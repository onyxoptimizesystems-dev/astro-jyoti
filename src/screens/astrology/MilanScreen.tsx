import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { skipToken } from '@reduxjs/toolkit/query';
import {
  AppText,
  Badge,
  Card,
  ChipGroup,
  Divider,
  FadeInView,
  HeroHeader,
  InfoNote,
  ProgressRing,
  QueryView,
  Screen,
  SectionHeader,
  SkeletonList,
  SkeletonReport,
} from '@/components/common';
import { DataTable, KootaRow, LanguageSwitch } from '@/components/astrology';
import { useLanguage } from '@/hooks/useLanguage';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import {
  useGetBirthProfilesQuery,
  useGetMilanQuery,
} from '@/services/api/modules/astrology';
import { bi } from '@/utils/kundaliYogas';
import {
  MILAN_BAND_TONE,
  defaultPair,
  doshaStatus,
  formatGuna,
  pairReady,
  personRows,
  profileOptions,
  scorePercent,
  type MilanPair,
} from '@/utils/milan';
import { DISCLAIMER, DISCLAIMER_HI } from '@/utils/modules';
import { colors, moduleColors, spacing } from '@/utils/theme';

const C = moduleColors.astrology;

export function MilanScreen(_: MainScreenProps<typeof ROUTES.KUNDLI_MILAN>) {
  const [lang] = useLanguage();
  const profiles = useGetBirthProfilesQuery();
  const [pair, setPair] = useState<MilanPair>({ boyId: null, girlId: null });
  // Pre-select a likely pair once the saved profiles arrive.
  const saved = profiles.data;
  useEffect(() => {
    if (saved) setPair(p => (p.boyId || p.girlId ? p : defaultPair(saved)));
  }, [saved]);

  const milan = useGetMilanQuery(
    pairReady(pair)
      ? { boyProfileId: pair.boyId, girlProfileId: pair.girlId }
      : skipToken,
  );

  return (
    <Screen
      header={
        <HeroHeader
          eyebrow={bi(lang, 'कुंडली मिलान', 'Kundli Milan')}
          title={bi(lang, 'Kundli Milan', 'कुंडली मिलान')}
          subtitle={bi(lang, 'Ashtakoota guna matching out of 36', 'अष्टकूट गुण मिलान, 36 में से')}
          from={C.dark}
          to={C.main}
          back
        />
      }
    >
      <LanguageSwitch />
      <QueryView
        query={profiles}
        skeleton={<SkeletonList count={2} />}
        isEmpty={d => d.length < 2}
        empty={
          <InfoNote text={bi(lang, 'Save birth details for both people first; matching needs two profiles.', 'पहले दोनों का जन्म विवरण सहेजें; मिलान के लिए दो प्रोफ़ाइल चाहिए।')} />
        }
      >
        {items => {
          const options = profileOptions(items);
          return (
            <Card style={styles.gap}>
              <SectionHeader title={bi(lang, 'Boy', 'वर')} />
              <ChipGroup
                options={options}
                value={pair.boyId}
                onChange={boyId => setPair(p => ({ ...p, boyId }))}
                color={C.main}
                scroll
              />
              <SectionHeader title={bi(lang, 'Girl', 'कन्या')} />
              <ChipGroup
                options={options}
                value={pair.girlId}
                onChange={girlId => setPair(p => ({ ...p, girlId }))}
                color={C.main}
                scroll
              />
              {pair.boyId && pair.boyId === pair.girlId && (
                <InfoNote tone="warning" text={bi(lang, 'Pick two different people.', 'दो अलग व्यक्ति चुनें।')} />
              )}
            </Card>
          );
        }}
      </QueryView>

      {pairReady(pair) && (
        <QueryView query={milan} skeleton={<SkeletonReport />}>
          {m => (
            <FadeInView style={styles.gap}>
              <Card style={styles.center}>
                <ProgressRing
                  value={scorePercent(m)}
                  color={C.main}
                  centerText={`${formatGuna(m.total)}/${m.max}`}
                  label={bi(lang, 'gunas', 'गुण')}
                />
                <Badge
                  label={bi(lang, m.verdict.label, m.verdict.labelHi)}
                  tone={MILAN_BAND_TONE[m.verdict.band]}
                />
                <AppText
                  variant="small"
                  color={colors.textSecondary}
                  align="center"
                >
                  {bi(lang, m.verdict.text, m.verdict.textHi)}
                </AppText>
              </Card>

              <Card>
                <SectionHeader title={bi(lang, 'Doshas', 'दोष')} />
                {m.doshas.map((d, i) => {
                  const s = doshaStatus(d, lang);
                  return (
                    <View key={d.name} style={styles.dosha}>
                      {i > 0 && <Divider />}
                      <View style={styles.head}>
                        <AppText variant="bodyStrong" style={styles.flex}>
                          {bi(lang, d.name, d.nameHi)}
                        </AppText>
                        <Badge label={s.label} tone={s.tone} />
                      </View>
                      <AppText variant="small" color={colors.textSecondary}>
                        {bi(lang, d.note, d.noteHi)}
                      </AppText>
                    </View>
                  );
                })}
              </Card>

              <Card>
                <SectionHeader
                  title={bi(lang, 'The eight kootas', 'आठ कूट')}
                  subtitle={bi(lang, 'Points scored out of each koota’s maximum', 'हर कूट के अधिकतम में से मिले अंक')}
                />
                {m.kootas.map((k, i) => (
                  <View key={k.key}>
                    {i > 0 && <Divider />}
                    <KootaRow koota={k} lang={lang} />
                  </View>
                ))}
              </Card>

              <Card>
                <SectionHeader
                  title={bi(lang, 'Side by side', 'साथ-साथ तुलना')}
                  subtitle={bi(lang, 'From each Moon’s sign and nakshatra', 'दोनों की चन्द्र राशि और नक्षत्र से')}
                />
                <DataTable
                  headers={['', m.boy.name, m.girl.name]}
                  rows={personRows(m, lang)}
                  flex={[1, 1.3, 1.3]}
                />
              </Card>

              {(lang === 'hi' ? m.notesHi : m.notes).map(n => (
                <InfoNote key={n} text={n} />
              ))}
              <InfoNote text={bi(lang, DISCLAIMER, DISCLAIMER_HI)} />
            </FadeInView>
          )}
        </QueryView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
  center: { alignItems: 'center', gap: spacing.sm },
  dosha: { gap: spacing.xs, paddingVertical: spacing.xs },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
});
