import React from 'react';
import { StyleSheet, View } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import {
  AppText,
  Button,
  Card,
  ChipGroup,
  Header,
  InfoNote,
  Input,
  Screen,
  SegmentedControl,
  SkeletonList,
} from '@/components/common';
import { useRuleForm } from '@/hooks/useRuleForm';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import { RULE_CONFIDENCES, RULE_EFFECTS, RULE_MODULES, SEVERITIES } from '@/utils/rules';
import { colors, spacing, typography } from '@/utils/theme';

const SEVERITY_SEGMENTS = SEVERITIES.map(s => ({ value: s, label: s }));

/** Create a rule, or edit one (approved rules save as a new draft version). */
export function RuleEditScreen({ route, navigation }: MainScreenProps<typeof ROUTES.RULE_EDIT>) {
  const ruleId = route.params?.ruleId;
  const form = useRuleForm(ruleId);
  const { draft, set, errors } = form;

  const save = async () => {
    const saved = await form.save();
    if (!saved) return;
    if (!ruleId) return navigation.replace(ROUTES.RULE_DETAIL, { ruleId: saved.id });
    if (saved.id === ruleId) return navigation.goBack();
    // Editing an approved rule made a new version: close the form and point the
    // detail screen underneath at the new draft.
    navigation.dispatch(state => {
      const routes = state.routes.slice(0, -1);
      const last = routes[routes.length - 1];
      if (last?.name === ROUTES.RULE_DETAIL) routes[routes.length - 1] = { ...last, params: { ruleId: saved.id } };
      return CommonActions.reset({ ...state, routes, index: routes.length - 1 });
    });
  };

  const loading = !!ruleId && form.existing.isLoading;

  return (
    <Screen
      header={<Header title={ruleId ? 'Edit rule' : 'New rule'} subtitle={ruleId ? draft.code : 'Saved as a draft for review'} />}
      keyboard
      footer={
        <Button
          title={form.editingApproved ? 'Save as new draft' : ruleId ? 'Save changes' : 'Create draft'}
          onPress={save}
          loading={form.saving}
          disabled={loading}
        />
      }
    >
      {loading ? (
        <SkeletonList count={4} />
      ) : (
        <>
          {form.editingApproved && (
            <InfoNote text="This rule is approved, so it can't change. Saving creates the next version as a draft." />
          )}
          <Card>
            <View style={styles.gap}>
              <Input
                label="Code"
                value={draft.code}
                onChangeText={t => set('code', t.toUpperCase())}
                autoCapitalize="characters"
                autoCorrect={false}
                placeholder="VASTU-KITCHEN-003"
                editable={!ruleId}
                hint={ruleId ? undefined : 'Using an existing code adds its next version.'}
                error={errors.code}
              />
              <Field label="Module">
                <ChipGroup options={RULE_MODULES} value={draft.module} onChange={v => set('module', v)} scroll />
              </Field>
              <Input
                label="Scope"
                value={draft.scope}
                onChangeText={t => set('scope', t)}
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="room"
                hint="What it is checked against: room, entrance, plot…"
                error={errors.scope}
              />
              <Field label="Effect">
                <SegmentedControl segments={RULE_EFFECTS} value={draft.effect} onChange={v => set('effect', v)} />
              </Field>
              <Field label="Severity (1 = minor, 5 = major)">
                <SegmentedControl segments={SEVERITY_SEGMENTS} value={draft.severity} onChange={v => set('severity', v)} />
              </Field>
            </View>
          </Card>

          <Card>
            <Input
              label="Condition (JSON-Logic)"
              value={draft.condition}
              onChangeText={t => set('condition', t)}
              multiline
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              style={typography.code}
              error={errors.condition}
              hint='Facts include type, zone8, zone16, floorNumber, e.g. {"in": [{"var": "zone8"}, ["NE"]]}'
            />
          </Card>

          <Card>
            <View style={styles.gap}>
              <Input
                label="What the user reads (English)"
                value={draft.resultEn}
                onChangeText={t => set('resultEn', t)}
                multiline
                error={errors.resultEn}
              />
              <Input label="हिन्दी (optional)" value={draft.resultHi} onChangeText={t => set('resultHi', t)} multiline />
              <Input
                label="Remedy codes (optional)"
                value={draft.remedyCodes}
                onChangeText={t => set('remedyCodes', t.toUpperCase())}
                autoCapitalize="characters"
                autoCorrect={false}
                placeholder="REM-012, REM-020"
              />
              <Input
                label="Conflict key (optional)"
                value={draft.conflictKey}
                onChangeText={t => set('conflictKey', t)}
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="kitchen-placement"
                hint="Rules with the same key: only the highest priority one applies."
                error={errors.conflictKey}
              />
            </View>
          </Card>

          <Card>
            <View style={styles.gap}>
              <View style={styles.row}>
                <View style={styles.flex}>
                  <Input label="Book" value={draft.book} onChangeText={t => set('book', t)} error={errors.book} />
                </View>
                <View style={styles.page}>
                  <Input
                    label="Page"
                    value={draft.page}
                    onChangeText={t => set('page', t.replace(/\D/g, ''))}
                    keyboardType="number-pad"
                    error={errors.page}
                  />
                </View>
              </View>
              <Field label="Confidence">
                <ChipGroup options={RULE_CONFIDENCES} value={draft.confidence} onChange={v => set('confidence', v)} scroll />
              </Field>
            </View>
          </Card>

          {form.saveError && (
            <AppText variant="small" color={colors.danger}>
              {form.saveError}
            </AppText>
          )}
        </>
      )}
    </Screen>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <AppText variant="caption" color={colors.textSecondary}>
        {label}
      </AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
  field: { gap: spacing.xs },
  row: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
  page: { width: 96 },
});
