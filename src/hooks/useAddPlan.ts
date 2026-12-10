import { useCallback, useState } from 'react';
import {
  PlanFileType,
  useCompleteVastuUploadMutation,
  useCreateVastuPlanMutation,
  useDeleteVastuPlanMutation,
  VastuPlan,
} from '@/services/api/modules/vastu';
import { errorMessage } from '@/components/common';
import { putToSignedUrl } from '@/services/upload';
import { config } from '@/utils/config';
import { PickedFile, planContentType, safeFileName } from '@/utils/planFile';
import { floorLabel } from '@/utils/vastu';

export type AddPlanStage = 'idle' | 'creating' | 'uploading' | 'finishing';

/** Sample file names used in demo mode when no real file was chosen. */
const DEMO_FILES: Record<PlanFileType, PickedFile> = {
  dxf: { uri: '', name: 'plan.dxf', type: 'application/dxf', size: null },
  dwg: { uri: '', name: 'plan.dwg', type: 'image/vnd.dwg', size: null },
  pdf: { uri: '', name: 'plan.pdf', type: 'application/pdf', size: null },
  image: { uri: '', name: 'plan.jpg', type: 'image/jpeg', size: null },
};

/**
 * Add a floor plan: create it, PUT the file to the signed URL, then mark the
 * upload complete (DXF/PDF then parse on the server). Without a file the plan
 * starts empty for drawing by hand. In demo mode the upload is skipped and a
 * missing file falls back to the sample plan.
 */
export function useAddPlan(projectId: string) {
  const [createPlan] = useCreateVastuPlanMutation();
  const [completeUpload] = useCompleteVastuUploadMutation();
  const [deletePlan] = useDeleteVastuPlanMutation();
  const [stage, setStage] = useState<AddPlanStage>('idle');
  const [error, setError] = useState<string | null>(null);

  const add = useCallback(
    async (
      floor: number,
      fileType: PlanFileType | null,
      picked: PickedFile | null,
    ): Promise<VastuPlan | null> => {
      setError(null);
      const file = fileType
        ? picked ?? (config.useMocks ? DEMO_FILES[fileType] : null)
        : null;
      if (fileType && !file) {
        setError('Choose the plan file first.');
        return null;
      }
      const contentType =
        fileType && file ? planContentType(fileType, file) : null;
      try {
        setStage('creating');
        const res = await createPlan({
          projectId,
          floorNumber: floor,
          floorLabel: floorLabel(floor),
          ...(fileType && file && contentType
            ? { fileType, fileName: safeFileName(file.name), contentType }
            : {}),
        }).unwrap();
        if (!res.upload || !file || !contentType) return res.plan;
        if (config.useMocks) return res.plan;
        setStage('uploading');
        try {
          await putToSignedUrl(res.upload, file, contentType);
        } catch {
          // Don't leave the floor stuck waiting for a file: remove it so the user can simply retry.
          await deletePlan({ planId: res.plan.id, projectId })
            .unwrap()
            .catch(() => undefined);
          setError(
            'The file could not be uploaded. Check your connection and try again.',
          );
          return null;
        }
        setStage('finishing');
        return await completeUpload(res.plan.id).unwrap();
      } catch (e) {
        setError(
          errorMessage(e as Parameters<typeof errorMessage>[0]) ??
            'Could not add the plan.',
        );
        return null;
      } finally {
        setStage('idle');
      }
    },
    [completeUpload, createPlan, deletePlan, projectId],
  );

  return { add, stage, busy: stage !== 'idle', error };
}
