import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useIsFocused } from '@react-navigation/native';
import { Camera as CameraIcon, Check, CheckCircle2, RotateCcw, Settings } from 'lucide-react-native';
import { Camera } from 'react-native-vision-camera';
import { AppText, Button, InfoNote, PageDots } from '@/components/common';
import { useScanCamera } from '@/hooks/useScanCamera';
import { colors, spacing } from '@/utils/theme';
import { ScanFrame } from './ScanFrame';

export interface ScanStep {
  key: string;
  title: string;
  hint: string;
}

/** Captured photo per step key (`file://` URIs; they stay on the phone). */
export type ScanPhotos = Record<string, string>;

interface GuidedScanProps {
  shape: 'face' | 'hand';
  steps: readonly ScanStep[];
  color: string;
  /**
   * Use the phone camera ('back' for palms, 'front' for a selfie). Without it,
   * or on a device with no camera (the iOS Simulator), each capture is simulated.
   */
  camera?: 'front' | 'back';
  /** Called after the last capture; the screen submits the scan. */
  onComplete: (capturedKeys: string[], photos: ScanPhotos) => void;
  submitting?: boolean;
  privacyNote: string;
}

const SIMULATED_CAPTURE_MS = 1400;

/**
 * Step-by-step capture: guide frame over the live camera, a review of each
 * photo (retake or use it) and progress dots.
 * TODO(landmarks): run MediaPipe hand/face landmarks on the photos on-device.
 */
export function GuidedScan({ shape, steps, color, camera, onComplete, submitting, privacyNote }: GuidedScanProps) {
  const cam = useScanCamera(camera ?? 'back');
  const focused = useIsFocused();
  const [index, setIndex] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [done, setDone] = useState<string[]>([]);
  const [photos, setPhotos] = useState<ScanPhotos>({});
  const [review, setReview] = useState<string | null>(null);
  const [captureError, setCaptureError] = useState(false);
  const step = steps[index];
  const finished = done.length === steps.length;
  const useCamera = !!camera && cam.state !== 'unavailable';
  const cameraReady = useCamera && cam.state === 'ready';

  const accept = (photoUri?: string) => {
    const nextPhotos = photoUri ? { ...photos, [step.key]: photoUri } : photos;
    const next = [...done, step.key];
    setPhotos(nextPhotos);
    setDone(next);
    setReview(null);
    if (next.length === steps.length) onComplete(next, nextPhotos);
    else setIndex(i => i + 1);
  };

  const capture = async () => {
    setCaptureError(false);
    setScanning(true);
    if (!cameraReady) {
      setTimeout(() => {
        setScanning(false);
        accept();
      }, SIMULATED_CAPTURE_MS);
      return;
    }
    try {
      setReview(await cam.takePhoto());
    } catch {
      setCaptureError(true);
    } finally {
      setScanning(false);
    }
  };

  const permissionOverlay =
    useCamera && cam.state !== 'ready' ? (
      <>
        <CameraIcon size={32} color={colors.textOnDark} />
        <AppText variant="bodyStrong" color={colors.textOnDark} align="center">
          {cam.state === 'blocked' ? 'Camera access is off' : 'Allow camera access'}
        </AppText>
        <AppText variant="small" color={colors.textOnDarkMuted} align="center">
          {cam.state === 'blocked'
            ? 'Turn on the camera for this app in Settings to scan.'
            : 'The camera is used only for these scan photos. They stay on your phone.'}
        </AppText>
        {cam.state === 'blocked' ? (
          <Button title="Open Settings" icon={Settings} size="sm" variant="accent" onPress={cam.openSettings} />
        ) : (
          <Button title="Allow camera" size="sm" variant="accent" onPress={cam.requestPermission} />
        )}
      </>
    ) : undefined;

  const hint = finished ? 'Reading…' : review ? 'Are the lines sharp and the whole palm visible?' : step.hint;

  return (
    <View style={styles.root}>
      <View style={styles.head}>
        <PageDots count={steps.length} index={Math.min(index, steps.length - 1)} color={color} />
        <Animated.View key={step.key} entering={FadeIn.duration(220)} exiting={FadeOut.duration(120)}>
          <AppText variant="h2" align="center">
            {finished ? 'All captured' : review ? `Check your ${step.title.toLowerCase()}` : step.title}
          </AppText>
          <AppText variant="small" color={colors.textMuted} align="center">
            Step {Math.min(index + 1, steps.length)} of {steps.length}
          </AppText>
        </Animated.View>
      </View>

      <ScanFrame
        shape={shape}
        color={color}
        scanning={scanning || submitting}
        hint={permissionOverlay ? undefined : hint}
        photoUri={review ?? (finished ? photos[steps[steps.length - 1].key] : null)}
        overlay={permissionOverlay}
        background={
          cameraReady && cam.device ? (
            <Camera
              style={StyleSheet.absoluteFill}
              device={cam.device}
              outputs={[cam.photoOutput]}
              isActive={focused && !review && !finished}
              resizeMode="cover"
              enableNativeTapToFocusGesture
              onError={() => setCaptureError(true)}
            />
          ) : undefined
        }
      />

      <View style={styles.actions}>
        {finished ? (
          <Button title="Preparing your reading…" icon={CheckCircle2} color={color} loading />
        ) : review ? (
          <View style={styles.row}>
            <Button title="Retake" icon={RotateCcw} variant="outline" onPress={() => setReview(null)} style={styles.flex} />
            <Button title="Use photo" icon={Check} color={color} onPress={() => accept(review)} style={styles.flex} />
          </View>
        ) : (
          <Button
            title={scanning ? 'Hold still…' : 'Capture'}
            icon={CameraIcon}
            color={color}
            onPress={capture}
            disabled={scanning || !!permissionOverlay}
          />
        )}
        {captureError && <InfoNote tone="warning" text="Could not take the photo. Hold steady and try again." />}
        {camera && cam.state === 'unavailable' && (
          <InfoNote text="No camera found on this device, so the capture is simulated." />
        )}
        <InfoNote tone="success" text={privacyNote} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.xl },
  head: { alignItems: 'center', gap: spacing.md },
  actions: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
});
