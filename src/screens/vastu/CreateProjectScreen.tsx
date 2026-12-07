import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Home, MapPin } from 'lucide-react-native';
import { AppText, Button, errorMessage, FadeInView, Header, Input, OptionCard, Screen } from '@/components/common';
import { PLAN_TYPE_ICONS, PlotSizeInput } from '@/components/vastu';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import { PlanType, useCreateVastuProjectMutation } from '@/services/api/modules/vastu';
import { colors, moduleColors, spacing } from '@/utils/theme';
import { invalidSides, toPlotDimensions, toPlotSizeDraft } from '@/utils/vastu';

const PLAN_TYPES: { value: PlanType; title: string; description: string }[] = [
  { value: 'house', title: 'House / villa', description: 'Room-by-room rules, floor by floor' },
  { value: 'flat', title: 'Flat / apartment', description: "Your flat's own boundary and main door" },
  { value: 'office', title: 'Office', description: "Owner's cabin, cash, reception, pantry" },
  { value: 'shop', title: 'Shop', description: 'Cash counter, owner seat, storage' },
  { value: 'industrial', title: 'Industrial plot', description: 'Machinery, boiler, raw material, loading' },
  { value: 'empty_plot', title: 'Empty plot', description: 'Shape, slope, roads and entrance' },
];

export function CreateProjectScreen({ navigation }: MainScreenProps<typeof ROUTES.VASTU_CREATE_PROJECT>) {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [planType, setPlanType] = useState<PlanType>('house');
  const [plotSize, setPlotSize] = useState(toPlotSizeDraft);
  const [create, { isLoading, error }] = useCreateVastuProjectMutation();
  const c = moduleColors.vastu;

  const submit = async () => {
    try {
      const project = await create({
        name: name.trim(),
        planType,
        address: address.trim() || undefined,
        plotDimensions: toPlotDimensions(plotSize),
      }).unwrap();
      navigation.replace(ROUTES.VASTU_PROJECT, { projectId: project.id });
    } catch {
      // shown below
    }
  };

  return (
    <Screen
      header={<Header title="New property" />}
      keyboard
      footer={<Button title="Create property" color={c.main} onPress={submit} loading={isLoading} disabled={name.trim().length < 2 || invalidSides(plotSize).length > 0} />}
    >
      <FadeInView style={styles.form}>
        <Input label="Property name" icon={Home} value={name} onChangeText={setName} placeholder="e.g. My home — Jaipur" />
        <Input label="Address (optional)" icon={MapPin} value={address} onChangeText={setAddress} placeholder="Area, city" />
      </FadeInView>
      <View style={styles.form}>
        <AppText variant="h3">What kind of property?</AppText>
        {PLAN_TYPES.map((t, i) => (
          <FadeInView key={t.value} index={i}>
            <OptionCard
              title={t.title}
              description={t.description}
              icon={PLAN_TYPE_ICONS[t.value]}
              selected={planType === t.value}
              onPress={() => setPlanType(t.value)}
              color={c.main}
            />
          </FadeInView>
        ))}
      </View>
      <View style={styles.form}>
        <View>
          <AppText variant="h3">Plot size</AppText>
          <AppText variant="small" color={colors.textMuted}>
            Optional · length of each side, e.g. north 30′, west 40′
          </AppText>
        </View>
        <PlotSizeInput value={plotSize} onChange={setPlotSize} color={c.main} />
      </View>
      {error && (
        <AppText variant="small" color={colors.danger}>
          {errorMessage(error)}
        </AppText>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ form: { gap: spacing.md } });
