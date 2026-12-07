import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { CalendarHeart } from 'lucide-react-native';
import { AppText, Badge, Button, FadeInView, Header, QueryView, Screen, SegmentedControl, Skeleton } from '@/components/common';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import { useGetVastuArticleQuery } from '@/services/api/modules/vastu';
import { colors, moduleColors, spacing } from '@/utils/theme';

function ArticleSkeleton() {
  return (
    <View style={styles.body}>
      <Skeleton width="40%" height={14} />
      <Skeleton width="90%" height={28} />
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} width={i % 3 === 2 ? '70%' : '100%'} />
      ))}
    </View>
  );
}

export function VastuArticleScreen({ route, navigation }: MainScreenProps<typeof ROUTES.VASTU_KNOWLEDGE>) {
  const query = useGetVastuArticleQuery(route.params.articleId);
  const c = moduleColors.vastu;
  const [lang, setLang] = useState<'en' | 'hi'>('en');

  return (
    <Screen header={<Header title={route.params.title} />}>
      <QueryView query={query} skeleton={<ArticleSkeleton />}>
        {a => (
          <FadeInView style={styles.body}>
            <Badge label={`${a.category} · ${a.readMinutes} min read`} color={c.dark} background={c.light} />
            <AppText variant="caption" color={c.main} weight="700">
              {a.titleHi}
            </AppText>
            <AppText variant="h1">{a.title}</AppText>
            {!!a.bodyHi?.length && (
              <SegmentedControl
                segments={LANGS}
                value={lang}
                onChange={setLang}
                color={c.main}
              />
            )}
            {(lang === 'hi' && a.bodyHi?.length ? a.bodyHi : a.body ?? []).map((p, i) => (
              <AppText key={`${lang}${i}`} variant="body" color={colors.textSecondary}>
                {p}
              </AppText>
            ))}
            {a.category === 'muhurat' && (
              <Button
                title={lang === 'hi' ? 'शुभ दिन खोजें' : 'Find auspicious days'}
                icon={CalendarHeart}
                onPress={() => navigation.navigate(ROUTES.VASTU_MUHURAT)}
              />
            )}
            {a.source && (
              <AppText variant="caption" color={colors.textMuted}>
                {`Source: ${a.source.book}, p.${a.source.pages}`}
              </AppText>
            )}
          </FadeInView>
        )}
      </QueryView>
    </Screen>
  );
}

const LANGS = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'हिन्दी' },
] as const;

const styles = StyleSheet.create({
  body: { gap: spacing.md },
});
