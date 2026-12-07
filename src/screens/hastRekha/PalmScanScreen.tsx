import React from 'react';
import { Header, InfoNote, Screen, errorMessage } from '@/components/common';
import { GuidedScan } from '@/components/scan';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import { useSubmitPalmScanMutation } from '@/services/api/modules/hastRekha';
import { moduleColors } from '@/utils/theme';

const STEPS = [
  { key: 'right', title: 'Right palm', hint: 'Open your right hand inside the outline' },
  { key: 'left', title: 'Left palm', hint: 'Now your left hand' },
] as const;

export function PalmScanScreen({ navigation }: MainScreenProps<typeof ROUTES.PALM_SCAN>) {
  const [submit, { isLoading, error }] = useSubmitPalmScanMutation();

  const onComplete = async (hands: string[]) => {
    try {
      const report = await submit({
        hands: hands as ('left' | 'right')[],
        // Placeholder until on-device hand landmarks and line tracing are wired in.
        measurements: { palmRatio: 1.02, fingerRatio: 0.84 },
        consentToStoreImages: false,
      }).unwrap();
      navigation.replace(ROUTES.PALM_REPORT, { reportId: report.id });
    } catch {
      // shown below
    }
  };

  return (
    <Screen header={<Header title="Palm scan" subtitle="हस्त रेखा" />}>
      <GuidedScan
        shape="hand"
        steps={STEPS}
        color={moduleColors.hastRekha.main}
        camera="back"
        onComplete={onComplete}
        submitting={isLoading}
        privacyNote="Palm photos stay on your phone and are not uploaded."
      />
      {error && <InfoNote tone="warning" text={errorMessage(error) ?? 'Could not read the scan'} />}
    </Screen>
  );
}
