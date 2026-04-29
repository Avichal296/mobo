import ImageResizer from '@bam.tech/react-native-image-resizer';

import type { ProcessedMarker } from '../../types/marker';

interface ProcessMarkerInput {
  markerId: string;
  sourceUri: string;
  rotationDegrees: 0 | 90 | 180 | 270;
}

export class MarkerProcessor {
  public async processMarker({
    markerId,
    sourceUri,
    rotationDegrees,
  }: ProcessMarkerInput): Promise<ProcessedMarker> {
    const resized = await ImageResizer.createResizedImage(
      sourceUri,
      300,
      300,
      'JPEG',
      100,
      rotationDegrees,
    );

    return {
      id: markerId,
      sourceUri,
      processedUri: resized.uri,
      capturedAt: Date.now(),
    };
  }
}
