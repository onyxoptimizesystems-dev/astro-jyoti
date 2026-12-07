import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { FileText } from 'lucide-react-native';
import { ChipGroup, EmptyState, FadeInView, HeroHeader, QueryView, Screen, SkeletonList } from '@/components/common';
import { ReportCard } from '@/components/home';
import { useOpenReport } from '@/hooks/useOpenReport';
import { useGetReportsQuery } from '@/services/api/modules/reports';
import { APP_MODULES } from '@/utils/modules';
import { ModuleKey, spacing } from '@/utils/theme';

type Filter = 'all' | ModuleKey;

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  ...APP_MODULES.map(m => ({ value: m.key as Filter, label: m.title })),
];

/** Every report the user has, filterable by module. */
export function ReportsScreen() {
  const [filter, setFilter] = useState<Filter>('all');
  const query = useGetReportsQuery(filter === 'all' ? undefined : { module: filter });
  const openReport = useOpenReport();

  return (
    <Screen
      inTabs
      header={<HeroHeader back={false} eyebrow="आपकी रिपोर्ट" title="My reports" subtitle="Every reading, saved and traceable." />}
      onRefresh={query.refetch}
      refreshing={query.isFetching && !query.isLoading}
    >
      <ChipGroup options={FILTERS} value={filter} onChange={setFilter} scroll />
      <QueryView
        query={query}
        skeleton={<SkeletonList count={5} />}
        isEmpty={d => d.items.length === 0}
        empty={<EmptyState icon={FileText} title="No reports yet" message="Reports you create in any module appear here." />}
      >
        {page => (
          <View style={styles.list}>
            {page.items.map((r, i) => (
              <FadeInView key={r.id} index={i}>
                <ReportCard report={r} onPress={() => openReport(r)} />
              </FadeInView>
            ))}
          </View>
        )}
      </QueryView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
});
