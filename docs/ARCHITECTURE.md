# Architecture

## Layers

1. **UI layer**
   - `src/screens/ScannerScreen.tsx`
   - Handles camera preview, user actions, and render of outputs.

2. **Session layer**
   - `src/hooks/useMarkerScanSession.ts`
   - Owns scan state, timer, target count (20), and result aggregation.

3. **Detection layer**
   - `src/services/marker/MarkerDetector.ts`
   - Validates candidate frames and estimates orientation.

4. **Processing layer**
   - `src/services/marker/MarkerProcessor.ts`
   - Rotates output and normalizes final image to strict `300x300`.

5. **Shared models**
   - `src/types/marker.ts`
   - Domain types and contract between layers.

## Why this structure

- Keeps camera concerns out of detection logic.
- Makes detector swappable without touching UI.
- Supports easy benchmark/testing per layer.
- Mirrors production architecture for maintainability.
