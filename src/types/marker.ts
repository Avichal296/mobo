export type ScanState = 'idle' | 'scanning' | 'complete' | 'error';

export interface ProcessedMarker {
  id: string;
  sourceUri: string;
  processedUri: string;
  capturedAt: number;
}

export interface MarkerDetectionResult {
  detected: boolean;
  confidence: number;
  rotationDegrees: 0 | 90 | 180 | 270;
}
