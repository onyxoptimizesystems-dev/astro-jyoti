import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BookOpen } from 'lucide-react-native';
import { AppText, PressableScale } from '@/components/common';
import type { KnowledgeArticle } from '@/services/api/modules/vastu';
import { colors, moduleColors, radius, shadows, spacing } from '@/utils/theme';

/** Horizontal-scroll knowledge card (free content). */
export function ArticleCard({ article, onPress }: { article: KnowledgeArticle; onPress: () => void }) {
  const c = moduleColors.vastu;
  return (
    <PressableScale onPress={onPress} style={[styles.card, shadows.sm]} accessibilityLabel={article.title}>
      <View style={[styles.top, { backgroundColor: c.light }]}>
        <BookOpen size={18} color={c.main} />
        <AppText variant="caption" color={c.dark} weight="700">
          {article.titleHi}
        </AppText>
      </View>
      <View style={styles.body}>
        <AppText variant="bodyStrong" numberOfLines={2}>
          {article.title}
        </AppText>
        <AppText variant="caption" color={colors.textMuted} numberOfLines={3}>
          {article.summary}
        </AppText>
        <AppText variant="caption" color={c.main} weight="700">
          {article.readMinutes} min read
        </AppText>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { width: 220, borderRadius: radius.lg, backgroundColor: colors.surface, overflow: 'hidden' },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md },
  body: { gap: spacing.xs, padding: spacing.md },
});
