import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ArrowUpRight } from 'lucide-react-native';
import { AppText, PressableScale } from '@/components/common';
import { AppModule } from '@/utils/modules';
import { colors, moduleColors, radius, shadows, spacing } from '@/utils/theme';

interface ModuleCardProps {
  module: AppModule;
  onPress: () => void;
  /** "tile" for the 2-column grid, "row" for the full-width list. */
  layout?: 'tile' | 'row';
}

/** Entry card for one of the five modules, in its own accent colour. */
export function ModuleCard({ module, onPress, layout = 'tile' }: ModuleCardProps) {
  const c = moduleColors[module.key];
  const Icon = module.icon;

  if (layout === 'row') {
    return (
      <PressableScale onPress={onPress} style={[styles.row, shadows.sm]} accessibilityLabel={module.title}>
        <View style={[styles.iconLg, { backgroundColor: c.light }]}>
          <Icon size={26} color={c.main} />
        </View>
        <View style={styles.flex}>
          <AppText variant="caption" color={c.main} weight="700">
            {module.titleHi}
          </AppText>
          <AppText variant="h3">{module.title}</AppText>
          <AppText variant="small" color={colors.textMuted}>
            {module.tagline}
          </AppText>
        </View>
        <ArrowUpRight size={20} color={c.main} />
      </PressableScale>
    );
  }

  return (
    <PressableScale onPress={onPress} style={[styles.tile, { backgroundColor: c.light }]} accessibilityLabel={module.title}>
      <View style={[styles.icon, { backgroundColor: c.main }]}>
        <Icon size={20} color={colors.textOnDark} />
      </View>
      <View style={styles.tileText}>
        <AppText variant="bodyStrong" color={c.dark} numberOfLines={1}>
          {module.title}
        </AppText>
        <AppText variant="caption" color={colors.textSecondary} numberOfLines={2}>
          {module.tagline}
        </AppText>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  tile: { flex: 1, minHeight: 128, padding: spacing.lg, borderRadius: radius.lg, justifyContent: 'space-between' },
  tileText: { gap: 2, marginTop: spacing.md },
  icon: { width: 40, height: 40, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  iconLg: { width: 56, height: 56, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
});
