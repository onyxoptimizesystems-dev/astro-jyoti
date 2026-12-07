import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppText,
  Card,
  Divider,
  FadeInView,
  Header,
  InfoNote,
  QueryView,
  Screen,
  SectionHeader,
  SegmentedControl,
  SkeletonReport,
} from '@/components/common';
import { HouseStrengthCard, InsightCard, PrashnaChartCard, ReasonRow, VerdictCard } from '@/components/prashna';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import { useGetPrashnaAnswerQuery } from '@/services/api/modules/prashna';
import { formatDateTime } from '@/utils/format';
import { citation, pick, splitDisclaimers } from '@/utils/prashna';
import { colors, moduleColors, spacing } from '@/utils/theme';

const C = moduleColors.prashna;
const LANGS = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'हिन्दी' },
] as const;

export function PrashnaAnswerScreen({ route }: MainScreenProps<typeof ROUTES.PRASHNA_ANSWER>) {
  const query = useGetPrashnaAnswerQuery(route.params.questionId);
  const [lang, setLang] = useState<'en' | 'hi'>('en');
  const hi = lang === 'hi';

  return (
    <Screen header={<Header title="Your answer" subtitle="प्रश्न फल" />}>
      <QueryView query={query} skeleton={<SkeletonReport />}>
        {a => {
          const d = splitDisclaimers(a.disclaimers);
          return (
            <>
              <FadeInView>
                <Card tint={C.light} elevated={false}>
                  <AppText variant="label" color={C.dark} uppercase>
                    {hi ? a.categoryTitleHi : a.categoryTitle}
                  </AppText>
                  <AppText variant="h3" style={styles.q}>
                    “{a.question}”
                  </AppText>
                  <AppText variant="caption" color={colors.textMuted}>
                    Asked {formatDateTime(a.askedAt)} · {a.location}
                    {a.locationSource === 'profile' ? ' (profile city)' : ''}
                  </AppText>
                </Card>
              </FadeInView>

              <SegmentedControl segments={LANGS} value={lang} onChange={setLang} color={C.main} />

              {a.askTimeNote && (
                <InfoNote
                  tone="warning"
                  text={[
                    pick(lang, a.askTimeNote.text, a.askTimeNote.textHi),
                    ...a.askTimeNote.items.map(i => `• ${pick(lang, i.text, i.textHi)}`),
                  ].join('\n')}
                />
              )}

              <FadeInView index={1}>
                <VerdictCard
                  verdict={a.verdict}
                  confidence={a.confidence}
                  timing={a.timing}
                  summary={pick(lang, a.summary, a.summaryHi)}
                  note={d.short ? pick(lang, d.short.text, d.short.textHi) : null}
                  hindi={hi}
                />
              </FadeInView>

              {a.insight && (
                <FadeInView index={2}>
                  <InsightCard insight={a.insight} hindi={hi} />
                </FadeInView>
              )}

              {a.ashtamangala && (
                <FadeInView index={2}>
                  <InsightCard insight={a.ashtamangala} hindi={hi} />
                </FadeInView>
              )}

              {a.weekCheck && (
                <FadeInView index={2}>
                  <InsightCard insight={a.weekCheck} hindi={hi} />
                </FadeInView>
              )}

              <FadeInView index={2}>
                <Card>
                  <SectionHeader title={hi ? 'आपकी वर्तमान स्थिति' : 'Where you stand now'} />
                  <AppText variant="body" color={colors.textSecondary}>
                    {pick(lang, a.querentState.text, a.querentState.textHi)}
                  </AppText>
                  <AppText variant="caption" color={colors.textMuted} style={styles.cite}>
                    From the lagna lord's dignity · {citation(a.querentState.source)}
                  </AppText>
                  {a.horaVisitor && (
                    <View style={styles.visitor}>
                      <Divider />
                      <AppText variant="body" color={colors.textSecondary}>
                        {pick(lang, a.horaVisitor.text, a.horaVisitor.textHi)}
                      </AppText>
                      <AppText variant="caption" color={colors.textMuted} style={styles.cite}>
                        Who may come by · {citation(a.horaVisitor.source)}
                      </AppText>
                    </View>
                  )}
                </Card>
              </FadeInView>

              <FadeInView index={3}>
                <PrashnaChartCard chart={a.chart} aroodha={a.aroodha} />
              </FadeInView>

              <FadeInView index={4}>
                <Card>
                  <SectionHeader
                    title={hi ? 'ताजिक योग' : 'Tajaka yogas'}
                    subtitle={hi ? 'क्या कार्य होगा' : 'Whether the matter comes about'}
                  />
                  {a.yogas.length === 0 ? (
                    <AppText variant="small" color={colors.textSecondary}>
                      {hi
                        ? 'लग्नेश और कार्येश के बीच कोई ताजिक योग नहीं बनता।'
                        : 'The lagna lord and the lord of the matter form no Tajaka yoga.'}
                    </AppText>
                  ) : (
                    a.yogas.map((y, i) => (
                      <View key={y.code}>
                        {i > 0 && <Divider />}
                        <ReasonRow
                          title={hi ? y.nameHi : `${y.name}${y.grade ? ` · ${y.grade}` : ''}`}
                          text={pick(lang, y.text, y.textHi)}
                          effect={y.effect}
                          source={y.source}
                        />
                      </View>
                    ))
                  )}
                </Card>
              </FadeInView>

              <FadeInView index={5}>
                <HouseStrengthCard score={a.houseScore} hindi={hi} />
              </FadeInView>

              <FadeInView index={6}>
                <Card>
                  <SectionHeader
                    title={hi ? 'यह उत्तर क्यों' : 'Why this answer'}
                    subtitle={hi ? 'हर कारण पुस्तक और पृष्ठ के साथ' : 'Every reason with its book and page'}
                  />
                  {a.reasons.map((r, i) => (
                    <View key={`${r.ruleCode}-${i}`}>
                      {i > 0 && <Divider />}
                      <ReasonRow text={pick(lang, r.text, r.textHi)} effect={r.effect} source={r.source} ruleCode={r.ruleCode} />
                    </View>
                  ))}
                </Card>
              </FadeInView>

              {d.notes.map(n => (
                <InfoNote key={n.code} text={pick(lang, n.text, n.textHi)} />
              ))}
              {d.general && <InfoNote text={pick(lang, d.general.text, d.general.textHi)} />}
            </>
          );
        }}
      </QueryView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  visitor: { gap: spacing.sm, marginTop: spacing.sm },
  q: { marginVertical: spacing.xs },
  cite: { marginTop: spacing.sm },
});
