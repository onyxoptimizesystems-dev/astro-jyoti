import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Button, errorMessage, FadeInView, Header, QueryView, Screen, Skeleton } from '@/components/common';
import { PlotSizeInput } from '@/components/vastu';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import { useGetVastuProjectQuery, useUpdateVastuProjectMutation } from '@/services/api/modules/vastu';
import { colors, moduleColors, radius, spacing } from '@/utils/theme';
import { invalidSides, toPlotDimensions, toPlotSizeDraft } from '@/utils/vastu';

const C = moduleColors.vastu;

/** Add or change the plot's side lengths for an existing property. */
export function PlotSizeScreen({ route, navigation }: MainScreenProps<typeof ROUTES.VASTU_PLOT_SIZE>) {
  const { projectId } = route.params;
  const query = useGetVastuProjectQuery(projectId);
  const [update, { isLoading, error }] = useUpdateVastuProjectMutation();
  const [draft, setDraft] = useState(toPlotSizeDraft);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!loaded && query.data) {
      setDraft(toPlotSizeDraft(query.data.plotDimensions));
      setLoaded(true);
    }
  }, [loaded, query.data]);

  const save = async () => {
    try {
      await update({ id: projectId, plotDimensions: toPlotDimensions(draft) ?? null }).unwrap();
      navigation.goBack();
    } catch {
      // shown below
    }
  };

  return (
    <Screen
      header={<Header title="Plot size" subtitle={query.data?.name} />}
      keyboard
      footer={
        <Button
          title="Save plot size"
          color={C.main}
          onPress={save}
          loading={isLoading}
          disabled={!loaded || invalidSides(draft).length > 0}
        />
      }
    >
      <QueryView query={query} skeleton={<Skeleton height={360} radius={radius.xl} />}>
        {() => (
          <FadeInView style={styles.gap}>
            <AppText variant="body" color={colors.textSecondary}>
              Enter the length of each boundary as measured on site or in the sale deed. Leave a side empty if you
              don't know it.
            </AppText>
            <PlotSizeInput value={draft} onChange={setDraft} color={C.main} />
          </FadeInView>
        )}
      </QueryView>
      {error && (
        <View>
          <AppText variant="small" color={colors.danger}>
            {errorMessage(error)}
          </AppText>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ gap: { gap: spacing.lg } });
