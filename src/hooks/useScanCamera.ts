import { useCallback } from 'react';
import { Linking } from 'react-native';
import {
  useCameraDevice,
  useCameraPermission,
  usePhotoOutput,
} from 'react-native-vision-camera';

export type ScanCameraState =
  | 'ready'
  | 'needs-permission'
  | 'blocked'
  | 'unavailable';

/**
 * Camera for guided scans: permission, device and a photo output.
 * `state` tells the UI what to show; `takePhoto` returns a `file://` URI of a
 * temporary JPEG that stays on the phone (nothing is uploaded here).
 * On the iOS Simulator there is no camera, so `state` is `unavailable`.
 */
export function useScanCamera(position: 'front' | 'back') {
  const { hasPermission, canRequestPermission, requestPermission } =
    useCameraPermission();
  const device = useCameraDevice(position);
  const photoOutput = usePhotoOutput({ qualityPrioritization: 'balanced' });

  const state: ScanCameraState = !device
    ? 'unavailable'
    : hasPermission
    ? 'ready'
    : canRequestPermission
    ? 'needs-permission'
    : 'blocked';

  const takePhoto = useCallback(async () => {
    const file = await photoOutput.capturePhotoToFile({}, {});
    return `file://${file.filePath}`;
  }, [photoOutput]);

  const openSettings = useCallback(() => Linking.openSettings(), []);

  return {
    state,
    device,
    photoOutput,
    requestPermission,
    openSettings,
    takePhoto,
  };
}
