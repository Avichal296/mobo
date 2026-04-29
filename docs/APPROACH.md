# Approach and Rationale

## Detection strategy

- Use a dedicated detector service to prevent UI coupling.
- Apply strict rejection rules first to reduce false positives.
- Estimate orientation and pass it to processing pipeline.

## Processing strategy

- Normalize every accepted result to `300x300`.
- Apply orientation correction before output.
- Keep output deterministic for evaluation.

## Performance strategy

- Camera capture is configured for speed-prioritized mode.
- Lightweight pipeline keeps scan loop responsive.
- Session state tracks total elapsed scan time.

## Accuracy strategy

- Detector and processor are separate for controlled tuning.
- Detector confidence threshold guards against weak matches.
- Design is ready for drop-in OpenCV contour and homography path.
