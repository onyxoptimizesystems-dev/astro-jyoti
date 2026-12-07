import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Archive, Check, Pencil, X } from 'lucide-react-native';
import {
  AppText,
  Badge,
  Button,
  Card,
  errorMessage,
  FadeInView,
  Header,
  IconButton,
  QueryView,
  Screen,
  SectionHeader,
  SkeletonList,
} from '@/components/common';
import { RuleTestCard } from '@/components/rules';
import { useConfirmAction } from '@/hooks/useConfirmAction';
import { useRuleTester } from '@/hooks/useRuleTester';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import { Rule, useGetRuleQuery, useReviewRuleMutation } from '@/services/api/modules/rules';
import { formatDate, humanize } from '@/utils/format';
import { EFFECT_TONE, pretty, REVIEW_ACTIONS, sourceText, STATUS_TONE } from '@/utils/rules';
import { colors, spacing } from '@/utils/theme';

const ACTIONS = {
  approved: { title: 'Approve', icon: Check, variant: 'primary' },
  rejected: { title: 'Reject', icon: X, variant: 'danger' },
  archived: { title: 'Archive', icon: Archive, variant: 'outline' },
} as const;

/** One rule: its text, condition and source, review buttons and a live test. */
export function RuleDetailScreen({ route, navigation }: MainScreenProps<typeof ROUTES.RULE_DETAIL>) {
  const rule = useGetRuleQuery(route.params.ruleId);

  return (
    <Screen
      header={
        <Header
          title={rule.data?.code ?? 'Rule'}
          subtitle={rule.data ? `Version ${rule.data.version}` : undefined}
          right={
            rule.data && (
              <IconButton
                icon={Pencil}
                accessibilityLabel="Edit rule"
                onPress={() => navigation.navigate(ROUTES.RULE_EDIT, { ruleId: route.params.ruleId })}
              />
            )
          }
        />
      }
      keyboard
    >
      <QueryView query={rule} skeleton={<SkeletonList count={3} />}>
        {r => <RuleDetail rule={r} />}
      </QueryView>
    </Screen>
  );
}

function RuleDetail({ rule }: { rule: Rule }) {
  const [review, reviewState] = useReviewRuleMutation();
  const confirm = useConfirmAction();
  const tester = useRuleTester(rule.condition);

  const act = (status: keyof typeof ACTIONS) => {
    const run = () => review({ id: rule.id, status }).unwrap().catch(() => undefined);
    if (status === 'approved') return run();
    confirm({
      title: `${ACTIONS[status].title} ${rule.code}?`,
      message:
        status === 'rejected'
          ? 'Rejected rules are not used in reports. You can approve it later.'
          : 'Archived rules are no longer used in reports.',
      confirmLabel: ACTIONS[status].title,
      onConfirm: run,
    });
  };

  return (
    <>
      <FadeInView>
        <Card>
          <View style={styles.badges}>
            <Badge label={humanize(rule.status)} tone={STATUS_TONE[rule.status]} />
            <Badge label={humanize(rule.effect)} tone={EFFECT_TONE[rule.effect]} />
            <Badge label={`Severity ${rule.severity}`} tone="neutral" />
            <Badge label={humanize(rule.confidence)} tone={rule.confidence === 'explicit' ? 'info' : 'warning'} />
          </View>
          <AppText variant="h3" style={styles.text}>
            {rule.resultEn}
          </AppText>
          {rule.resultHi && <AppText variant="body">{rule.resultHi}</AppText>}
          <AppText variant="small" color={colors.textMuted} style={styles.text}>
            {humanize(rule.module)} · {humanize(rule.scope)} · {sourceText(rule.source)}
            {rule.approvedAt ? ` · approved ${formatDate(rule.approvedAt)}` : ''}
          </AppText>
          {rule.remedyCodes.length > 0 && (
            <AppText variant="small" color={colors.textSecondary}>
              Remedies: {rule.remedyCodes.join(', ')}
            </AppText>
          )}
        </Card>
      </FadeInView>

      <View style={styles.actions}>
        {REVIEW_ACTIONS[rule.status].map(s => (
          <Button
            key={s}
            title={ACTIONS[s].title}
            icon={ACTIONS[s].icon}
            variant={ACTIONS[s].variant}
            onPress={() => act(s)}
            loading={reviewState.isLoading && reviewState.originalArgs?.status === s}
            disabled={reviewState.isLoading}
            style={styles.flex}
          />
        ))}
      </View>
      {reviewState.error && (
        <AppText variant="small" color={colors.danger}>
          {errorMessage(reviewState.error)}
        </AppText>
      )}
      {rule.status === 'approved' && (
        <AppText variant="small" color={colors.textMuted}>
          Approved rules can't change: editing saves a new draft version for review.
        </AppText>
      )}

      <View>
        <SectionHeader title="Condition" subtitle="JSON-Logic, checked against each room, door or plot" />
        <Card>
          <AppText variant="code">{pretty(rule.condition)}</AppText>
        </Card>
      </View>

      <RuleTestCard
        facts={tester.facts}
        onFactsChange={tester.setFacts}
        onRun={tester.run}
        running={tester.running}
        matched={tester.matched}
        error={tester.error}
      />
    </>
  );
}

const styles = StyleSheet.create({
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  text: { marginTop: spacing.sm },
  actions: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
});
