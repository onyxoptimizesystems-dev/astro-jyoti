import { useCallback, useState } from 'react';
import {
  errorCodes,
  isErrorWithCode,
  pick,
  types,
} from '@react-native-documents/picker';
import {
  Asset,
  launchCamera,
  launchImageLibrary,
} from 'react-native-image-picker';
import type { PlanFileType } from '@/services/api/modules/vastu/types';
import { PickedFile, planFileProblem } from '@/utils/planFile';

export type PickSource = 'files' | 'library' | 'camera';

const fromAsset = (a: Asset): PickedFile | null =>
  a.uri
    ? {
        uri: a.uri,
        name: a.fileName ?? 'plan.jpg',
        type: a.type ?? null,
        size: a.fileSize ?? null,
      }
    : null;

/** Which document types the Files sheet shows. iOS has no DXF/DWG type, so those show all files. */
const filesFor = (fileType: PlanFileType) =>
  fileType === 'pdf'
    ? [types.pdf]
    : fileType === 'image'
    ? [types.images]
    : [types.allFiles];

/**
 * Pick a plan file from Files, the photo library or the camera and check it
 * fits the plan type. `file` is the accepted file; `error` says why one was
 * refused. Cancelling leaves both as they were.
 */
export function usePlanFilePicker() {
  const [file, setFile] = useState<PickedFile | null>(null);
  const [error, setError] = useState<string | null>(null);

  const choose = useCallback(
    async (fileType: PlanFileType, source: PickSource) => {
      let picked: PickedFile | null = null;
      try {
        if (source === 'files') {
          const [doc] = await pick({ type: filesFor(fileType) });
          picked = {
            uri: doc.uri,
            name: doc.name ?? 'plan',
            type: doc.type,
            size: doc.size,
          };
        } else {
          const opts = {
            mediaType: 'photo',
            quality: 0.9,
            assetRepresentationMode: 'compatible',
          } as const;
          const res =
            source === 'camera'
              ? await launchCamera({ ...opts, saveToPhotos: false })
              : await launchImageLibrary(opts);
          if (res.didCancel) return;
          if (res.errorCode) {
            setError(
              res.errorCode === 'camera_unavailable'
                ? 'No camera on this device. Choose a photo instead.'
                : res.errorCode === 'permission'
                ? 'Allow camera or photo access in Settings to add a plan photo.'
                : res.errorMessage ?? 'Could not open the photo.',
            );
            return;
          }
          picked = res.assets?.[0] ? fromAsset(res.assets[0]) : null;
        }
      } catch (e) {
        if (isErrorWithCode(e) && e.code === errorCodes.OPERATION_CANCELED)
          return;
        setError('Could not open that file. Try another one.');
        return;
      }
      if (!picked) return;
      const problem = planFileProblem(fileType, picked);
      setError(problem);
      setFile(problem ? null : picked);
    },
    [],
  );

  const clear = useCallback(() => {
    setFile(null);
    setError(null);
  }, []);

  return { file, error, choose, clear };
}
