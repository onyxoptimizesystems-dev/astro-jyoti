import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BookCheck, Plus } from 'lucide-react-native';
import {
  Button,
  ChipGroup,
  EmptyState,
  FadeInView,
  Header,
  QueryView,
  Screen,
  SkeletonList,
} from '@/components/common';
import { RuleCard } from '@/components/rules';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import { AppModuleName, RuleStatus, useGetRulesQuery } from '@/services/api/modules/rules';
import { RULE_MODULES, RULE_STATUSES } from '@/utils/rules';
import { spacing } from '@/utils/theme';

type StatusFilter = RuleStatus | 'all';
const STATUS_FILTERS = [{ value: 'all', label: 'All' } as const, ...RULE_STATUSES];

/** Rule library (expert / admin): review queue filtered by module and status. */
export function RulesScreen({ navigation }: MainScreenProps<typeof ROUTES.RULES>) {
  const [module, setModule] = useState<AppModuleName>('vastu');
  const [status, setStatus] = useState<StatusFilter>('draft');
  const rules = useGetRulesQuery({ module, ...(status === 'all' ? {} : { status }), limit: 50 });

  return (
    <Screen
      header={<Header title="Rule library" subtitle="Review rules before they reach reports" />}
      onRefresh={rules.refetch}
      refreshing={rules.isFetching && !rules.isLoading}
      footer={<Button title="New rule" icon={Plus} onPress={() => navigation.navigate(ROUTES.RULE_EDIT, {})} />}
    >
      <View style={styles.filters}>
        <ChipGroup options={RULE_MODULES} value={module} onChange={setModule} scroll />
        <ChipGroup options={STATUS_FILTERS} value={status} onChange={setStatus} scroll />
      </View>
      <QueryView
        query={rules}
        skeleton={<SkeletonList count={3} />}
        isEmpty={p => p.items.length === 0}
        empty={
          <EmptyState
            icon={BookCheck}
            title={status === 'draft' ? 'Nothing to review' : 'No rules here'}
            message="Try another module or status."
          />
        }
      >
        {page => (
          <View style={styles.list}>
            {page.items.map((r, i) => (
              <FadeInView key={r.id} index={i}>
                <RuleCard rule={r} onPress={() => navigation.navigate(ROUTES.RULE_DETAIL, { ruleId: r.id })} />
              </FadeInView>
            ))}
          </View>
        )}
      </QueryView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { gap: spacing.sm },
  list: { gap: spacing.md },
});
