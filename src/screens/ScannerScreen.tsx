import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProcessedGrid } from '../components/ProcessedGrid';
import { useMarkerScanSession } from '../hooks/useMarkerScanSession';

function pickHighResolutionFormat(device: ReturnType<typeof useCameraDevice>) {
  if (!device) {
    return undefined;
  }
  const format = device.formats.find(
    fmt => fmt.photoWidth >= 2000 && fmt.photoWidth <= 3000,
  );
  return format ?? device.formats[0];
}

export function ScannerScreen(): React.JSX.Element {
  const cameraRef = useRef<Camera>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [requestingPermission, setRequestingPermission] = useState(true);
  const [hasPermission, setHasPermission] = useState(false);
  const [captureBusy, setCaptureBusy] = useState(false);

  const device = useCameraDevice('back');
  const format = useMemo(() => pickHighResolutionFormat(device), [device]);

  const { state, error, processedMarkers, stats, reset, addPhotoForProcessing } =
    useMarkerScanSession();

  React.useEffect(() => {
    (async () => {
      const status = await Camera.requestCameraPermission();
      setHasPermission(status === 'granted');
      setRequestingPermission(false);
    })();
  }, []);

  const onCapturePress = async () => {
    if (!cameraRef.current || captureBusy || state === 'complete') {
      return;
    }
    setCaptureBusy(true);
    try {
      const photo = await cameraRef.current.takePhoto({
        enableShutterSound: false,
      });

      await addPhotoForProcessing(`file://${photo.path}`);
    } catch (e) {
      Alert.alert(
        'Capture failed',
        e instanceof Error ? e.message : 'Unknown camera failure',
      );
    } finally {
      setCaptureBusy(false);
    }
  };

  if (requestingPermission) {
    return (
      <SafeAreaView style={styles.loader}>
        <ActivityIndicator color="#86efac" size="large" />
        <Text style={styles.subtle}>Checking camera permission...</Text>
      </SafeAreaView>
    );
  }

  if (!hasPermission || !device) {
    return (
      <SafeAreaView style={styles.loader}>
        <Text style={styles.error}>
          Camera unavailable. Grant camera permission and relaunch.
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <View style={styles.cameraShell}>
        <Camera
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          device={device}
          photo
          format={format}
          isActive={cameraReady}
          onInitialized={() => setCameraReady(true)}
        />
        <View style={styles.overlay}>
          <Text style={styles.title}>Alemeno Marker Scanner</Text>
          <Text style={styles.subtle}>
            Captured {stats.capturedCount}/{stats.targetCount}
          </Text>
          <Text style={styles.subtle}>Remaining {stats.remainingCount}</Text>
        </View>
      </View>

      <View style={styles.controls}>
        <Pressable onPress={onCapturePress} style={styles.primary}>
          <Text style={styles.primaryText}>
            {captureBusy ? 'Processing...' : 'Capture Marker'}
          </Text>
        </Pressable>
        <Pressable onPress={reset} style={styles.secondary}>
          <Text style={styles.secondaryText}>Reset Session</Text>
        </Pressable>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <ProcessedGrid items={processedMarkers} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0b1120',
    paddingHorizontal: 12,
  },
  cameraShell: {
    marginTop: 12,
    height: 280,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#111827',
  },
  overlay: {
    position: 'absolute',
    left: 12,
    top: 12,
    backgroundColor: 'rgba(0,0,0,0.35)',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
  },
  title: {
    color: '#e5e7eb',
    fontWeight: '700',
    fontSize: 15,
    marginBottom: 2,
  },
  subtle: {
    color: '#cbd5e1',
    fontSize: 12,
  },
  controls: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: 14,
  },
  primary: {
    flex: 1,
    backgroundColor: '#16a34a',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  primaryText: {
    color: '#052e16',
    fontWeight: '700',
  },
  secondary: {
    flex: 1,
    backgroundColor: '#172554',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  secondaryText: {
    color: '#bfdbfe',
    fontWeight: '700',
  },
  loader: {
    flex: 1,
    backgroundColor: '#0b1120',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 24,
  },
  error: {
    color: '#fca5a5',
    marginBottom: 12,
  },
});
