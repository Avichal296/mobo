import { toByteArray } from 'base64-js';
import jpeg from 'jpeg-js';
import RNFS from 'react-native-fs';

import type { MarkerDetectionResult } from '../../types/marker';

type GrayImage = {
  width: number;
  height: number;
  pixels: Uint8Array;
};

type Region = { x0: number; y0: number; x1: number; y1: number };

function rgbaToGray(
  data: Uint8Array,
  width: number,
  height: number,
  sampleStep: number,
): GrayImage {
  const outW = Math.max(1, Math.floor(width / sampleStep));
  const outH = Math.max(1, Math.floor(height / sampleStep));
  const gray = new Uint8Array(outW * outH);

  for (let y = 0; y < outH; y += 1) {
    for (let x = 0; x < outW; x += 1) {
      const srcX = x * sampleStep;
      const srcY = y * sampleStep;
      const i = (srcY * width + srcX) * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      gray[y * outW + x] = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
    }
  }

  return { width: outW, height: outH, pixels: gray };
}

function threshold(gray: GrayImage): Uint8Array {
  let sum = 0;
  for (let i = 0; i < gray.pixels.length; i += 1) {
    sum += gray.pixels[i];
  }
  const mean = sum / gray.pixels.length;
  const t = Math.max(60, Math.min(190, Math.round(mean * 0.88)));
  const out = new Uint8Array(gray.pixels.length);

  for (let i = 0; i < gray.pixels.length; i += 1) {
    out[i] = gray.pixels[i] < t ? 1 : 0;
  }
  return out;
}

function findInkRegion(mask: Uint8Array, width: number, height: number): Region | null {
  let x0 = width;
  let y0 = height;
  let x1 = 0;
  let y1 = 0;
  let count = 0;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (mask[y * width + x] === 0) {
        continue;
      }
      count += 1;
      if (x < x0) x0 = x;
      if (y < y0) y0 = y;
      if (x > x1) x1 = x;
      if (y > y1) y1 = y;
    }
  }

  if (count < width * height * 0.02) {
    return null;
  }
  return { x0, y0, x1, y1 };
}

function sampleDarkRatio(
  mask: Uint8Array,
  width: number,
  region: Region,
  inset = 0,
): number {
  const sx0 = Math.max(0, region.x0 + inset);
  const sy0 = Math.max(0, region.y0 + inset);
  const sx1 = Math.min(width - 1, region.x1 - inset);
  const h = Math.floor(mask.length / width);
  const sy1 = Math.min(h - 1, region.y1 - inset);
  let dark = 0;
  let total = 0;

  for (let y = sy0; y <= sy1; y += 1) {
    for (let x = sx0; x <= sx1; x += 1) {
      total += 1;
      if (mask[y * width + x] === 1) {
        dark += 1;
      }
    }
  }
  return total > 0 ? dark / total : 0;
}

function estimateRotation(mask: Uint8Array, width: number, r: Region): 0 | 90 | 180 | 270 {
  const w = Math.max(1, r.x1 - r.x0 + 1);
  const h = Math.max(1, r.y1 - r.y0 + 1);
  const s = Math.max(2, Math.floor(Math.min(w, h) * 0.14));

  const corner = (xStart: number, yStart: number): number => {
    const region: Region = {
      x0: xStart,
      y0: yStart,
      x1: xStart + s - 1,
      y1: yStart + s - 1,
    };
    return sampleDarkRatio(mask, width, region);
  };

  const tl = corner(r.x0, r.y0);
  const tr = corner(r.x1 - s + 1, r.y0);
  const bl = corner(r.x0, r.y1 - s + 1);
  const br = corner(r.x1 - s + 1, r.y1 - s + 1);

  const values = [tl, tr, bl, br];
  let maxIdx = 0;
  for (let i = 1; i < values.length; i += 1) {
    if (values[i] > values[maxIdx]) {
      maxIdx = i;
    }
  }

  const rotationMap: Array<0 | 90 | 180 | 270> = [0, 90, 270, 180];
  return rotationMap[maxIdx];
}

export class MarkerDetector {
  public async detectFromPhotoPath(photoPath: string): Promise<MarkerDetectionResult> {
    const raw = await RNFS.readFile(photoPath.replace('file://', ''), 'base64');
    const bytes = toByteArray(raw);
    const decoded = jpeg.decode(bytes, { useTArray: true });

    const gray = rgbaToGray(
      decoded.data as Uint8Array,
      decoded.width,
      decoded.height,
      Math.max(1, Math.floor(Math.max(decoded.width, decoded.height) / 320)),
    );
    const mask = threshold(gray);
    const region = findInkRegion(mask, gray.width, gray.height);

    if (!region) {
      return { detected: false, confidence: 0, rotationDegrees: 0 };
    }

    const regionW = region.x1 - region.x0 + 1;
    const regionH = region.y1 - region.y0 + 1;
    const aspect = regionW / regionH;
    const squareScore = 1 - Math.min(Math.abs(1 - aspect), 1);

    const borderThickness = Math.max(2, Math.floor(Math.min(regionW, regionH) * 0.09));
    const outerRatio = sampleDarkRatio(mask, gray.width, region, 0);
    const innerRatio = sampleDarkRatio(mask, gray.width, region, borderThickness);
    const borderRatio = Math.max(0, outerRatio - innerRatio);
    const emptyInsideRatio = 1 - innerRatio;

    const shapePass = squareScore > 0.9;
    const borderPass = borderRatio > 0.12;
    const emptyPass = emptyInsideRatio > 0.6;
    const detected = shapePass && borderPass && emptyPass;

    const confidence = Math.max(
      0,
      Math.min(
        0.99,
        0.45 * squareScore +
          0.3 * Math.min(borderRatio / 0.2, 1) +
          0.25 * Math.min(emptyInsideRatio / 0.75, 1),
      ),
    );

    return {
      detected,
      confidence,
      rotationDegrees: detected ? estimateRotation(mask, gray.width, region) : 0,
    };
  }
}
