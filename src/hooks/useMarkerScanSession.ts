import { useCallback, useMemo, useState } from 'react';

import { MarkerDetector } from '../services/marker/MarkerDetector';
import { MarkerProcessor } from '../services/marker/MarkerProcessor';
import type { ProcessedMarker, ScanState } from '../types/marker';

const detector = new MarkerDetector();
const processor = new MarkerProcessor();
const TARGET_MARKER_COUNT = 20;

export function useMarkerScanSession() {
  const [state, setState] = useState<ScanState>('idle');
  const [processedMarkers, setProcessedMarkers] = useState<ProcessedMarker[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);

  const reset = useCallback(() => {
    setState('idle');
    setProcessedMarkers([]);
    setError(null);
    setStartedAt(null);
  }, []);

  const addPhotoForProcessing = useCallback(async (photoUri: string) => {
    try {
      if (!startedAt) {
        setStartedAt(Date.now());
      }
      setState('scanning');
      const detection = await detector.detectFromPhotoPath(photoUri);

      if (!detection.detected || detection.confidence < 0.9) {
        return;
      }

      const markerId = `marker-${Date.now()}-${processedMarkers.length + 1}`;
      const processed = await processor.processMarker({
        markerId,
        sourceUri: photoUri,
        rotationDegrees: detection.rotationDegrees,
      });

      setProcessedMarkers(prev => {
        const next = [...prev, processed];
        if (next.length >= TARGET_MARKER_COUNT) {
          setState('complete');
          return next.slice(0, TARGET_MARKER_COUNT);
        }
        return next;
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to process marker');
      setState('error');
    }
  }, [processedMarkers.length, startedAt]);

  const stats = useMemo(() => {
    const elapsedMs = startedAt ? Date.now() - startedAt : 0;
    return {
      capturedCount: processedMarkers.length,
      remainingCount: Math.max(TARGET_MARKER_COUNT - processedMarkers.length, 0),
      elapsedMs,
      targetCount: TARGET_MARKER_COUNT,
    };
  }, [processedMarkers.length, startedAt]);

  return {
    state,
    error,
    processedMarkers,
    stats,
    reset,
    addPhotoForProcessing,
  };
}
