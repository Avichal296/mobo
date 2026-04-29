# Workflow

1. User opens app and grants camera permission.
2. App initializes back camera using high-resolution format.
3. User captures a frame.
4. Detector validates whether frame contains target marker.
5. If valid, detector returns orientation estimate.
6. Processor rotates and resizes marker image to `300x300`.
7. Session adds processed marker to result list.
8. Steps 3-7 repeat until 20 markers are collected.
9. UI displays all processed markers in a result grid.
10. User can reset and run another full scan session.
