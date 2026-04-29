# Custom Marker Specification

## Geometry

- Outer shape: perfect square.
- Color palette: black and white only.
- Inner region: at least 60% empty for data encoding.

## Recommended print spec

- Marker size: 60mm x 60mm.
- Outer border thickness: 6mm.
- Quiet zone around marker: minimum 8mm.
- Paper: matte, non-reflective preferred.

## Orientation anchors

- Use asymmetric corner anchors so rotation can be inferred.
- Example:
  - Top-left anchor: 12x12 black block
  - Top-right anchor: 8x8 black block
  - Bottom-left anchor: 6x6 black block
  - Bottom-right anchor: checker block

## Test data recommendation

- Correct marker images: frontal + rotated + partial lighting changes.
- Incorrect marker images: squares, frames, QR-like patterns.
- Keep both datasets in a dedicated `assets/tests` folder in final submission.
