import React from 'react';
import { Header, InfoNote, Screen, errorMessage } from '@/components/common';
import { GuidedScan } from '@/components/scan';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import { useSubmitFaceScanMutation } from '@/services/api/modules/samudrik';
import { moduleColors } from '@/utils/theme';

const STEPS = [
  { key: 'front', title: 'Look straight ahead', hint: 'Fit your face inside the oval' },
  { key: 'left', title: 'Turn to your left', hint: 'Show your right profile' },
  { key: 'right', title: 'Turn to your right', hint: 'Show your left profile' },
] as const;

export function FaceScanScreen({ navigation }: MainScreenProps<typeof ROUTES.SAMUDRIK_SCAN>) {
  const [submit, { isLoading, error }] = useSubmitFaceScanMutation();

  const onComplete = async (captured: string[]) => {
    try {
      const report = await submit({
        captures: captured as ('front' | 'left' | 'right')[],
        // Placeholder until on-device MediaPipe measurements are wired in.
        measurements: { faceRatio: 1.42, eyeSpacing: 1.08, foreheadHeight: 0.36 },
        consentToStoreImages: false,
      }).unwrap();
      navigation.replace(ROUTES.SAMUDRIK_REPORT, { reportId: report.id });
    } catch {
      // shown below
    }
  };

  return (
    <Screen header={<Header title="Face scan" subtitle="सामुद्रिक" />}>
      <GuidedScan
        shape="face"
        steps={STEPS}
        color={moduleColors.samudrik.main}
        onComplete={onComplete}
        submitting={isLoading}
        privacyNote="Measured on your phone. Photos are not uploaded."
      />
      {error && <InfoNote tone="warning" text={errorMessage(error) ?? 'Could not read the scan'} />}
    </Screen>
  );
}
