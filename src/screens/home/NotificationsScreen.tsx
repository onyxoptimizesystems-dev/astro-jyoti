import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BellRing, FileCheck2, Gift, Info, LucideIcon } from 'lucide-react-native';
import { AppText, Card, EmptyState, FadeInView, Header, QueryView, Screen, SkeletonList } from '@/components/common';
import { NotificationKind, useGetNotificationsQuery } from '@/services/api/modules/profile';
import { formatDateTime } from '@/utils/format';
import { colors, radius, spacing } from '@/utils/theme';

const KIND: Record<NotificationKind, { icon: LucideIcon; color: string; bg: string }> = {
  report_ready: { icon: FileCheck2, color: colors.success, bg: colors.successLight },
  offer: { icon: Gift, color: colors.accentDark, bg: colors.accentLight },
  reminder: { icon: BellRing, color: colors.primary, bg: colors.primaryLight },
  system: { icon: Info, color: colors.textSecondary, bg: colors.surfaceMuted },
};

export function NotificationsScreen() {
  const query = useGetNotificationsQuery();
  return (
    <Screen header={<Header title="Notifications" />} onRefresh={query.refetch} refreshing={query.isFetching && !query.isLoading}>
      <QueryView
        query={query}
        skeleton={<SkeletonList count={5} />}
        isEmpty={d => d.length === 0}
        empty={<EmptyState title="All caught up" message="Report updates and reminders will appear here." />}
      >
        {items => (
          <View style={styles.list}>
            {items.map((n, i) => {
              const k = KIND[n.kind];
              const Icon = k.icon;
              return (
                <FadeInView key={n.id} index={i}>
                  <Card style={styles.row} tint={n.read ? colors.surface : colors.goldLight} elevated={n.read}>
                    <View style={[styles.icon, { backgroundColor: k.bg }]}>
                      <Icon size={18} color={k.color} />
                    </View>
                    <View style={styles.text}>
                      <AppText variant="bodyStrong">{n.title}</AppText>
                      <AppText variant="small" color={colors.textSecondary}>
                        {n.body}
                      </AppText>
                      <AppText variant="caption" color={colors.textMuted}>
                        {formatDateTime(n.createdAt)}
                      </AppText>
                    </View>
                  </Card>
                </FadeInView>
              );
            })}
          </View>
        )}
      </QueryView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.md },
  icon: { width: 40, height: 40, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
});
