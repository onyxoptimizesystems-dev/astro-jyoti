import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppText,
  Badge,
  Card,
  InfoNote,
  QueryView,
  SectionHeader,
  SkeletonReport,
} from '@/components/common';
import type { LalKitabLifeQuery } from '@/hooks/useLalKitabLife';
import type { LkLife } from '@/services/api/modules/astrology';
import { grahaName } from '@/utils/kpPromises';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { LkSection, lkText, noteText } from '@/utils/lalKitab';
import {
  lkComboTitle,
  lkHouseLine,
  lkMarriageYears,
  lkPairSubtitle,
  lkRajYogaLine,
  lkWealthLines,
} from '@/utils/lkLife';
import { colors, spacing } from '@/utils/theme';
import { LkGroupBlock } from './LkGroupBlock';
import { LkLinesCard } from './LkLinesCard';

interface LkLifeViewProps {
  query: LalKitabLifeQuery;
  section: LkSection;
  lang: KundaliLang;
}

/** Lal Kitab P5: planets sharing a house, or the life-area cards. */
export function LkLifeView({ query, section, lang }: LkLifeViewProps) {
  return (
    <QueryView query={query} skeleton={<SkeletonReport />}>
      {l => (
        <View style={styles.gap}>
          {section === 'combinations' ? (
            <Combinations l={l} lang={lang} />
          ) : (
            <LifeAreas l={l} lang={lang} />
          )}
        </View>
      )}
    </QueryView>
  );
}

interface PartProps {
  l: LkLife;
  lang: KundaliLang;
}

function RajYoga({ l, lang }: PartProps) {
  return (
    <LkLinesCard
      title={bi(lang, 'Raj yoga', 'राजयोग')}
      subtitle={bi(
        lang,
        `Checked against ${l.rajYoga.total} charts in the book · AS p351`,
        `किताब के ${l.rajYoga.total} टेवों से मिलान · AS p351`,
      )}
      lines={l.rajYoga.matched.map(y => lkRajYogaLine(y, lang))}
      empty={[
        bi(
          lang,
          'This chart matches none of them.',
          'यह टेवा इनमें से किसी से नहीं मिलता।',
        ),
        ...l.rajYoga.notes.map(n => bi(lang, n.en, n.hi)),
      ].join(' ')}
    />
  );
}

function Combinations({ l, lang }: PartProps) {
  return (
    <>
      <Pairs l={l} lang={lang} />
      <RajYoga l={l} lang={lang} />
      {l.notes.map(n => (
        <InfoNote key={n.code} text={noteText(n, lang)} />
      ))}
    </>
  );
}

function Pairs({ l, lang }: PartProps) {
  if (!l.combos.length)
    return (
      <LkLinesCard
        title={bi(lang, 'Planets together', 'ग्रहों का योग')}
        lines={[]}
        empty={bi(
          lang,
          'No two planets share a house in this chart.',
          'इस टेवे में कोई दो ग्रह एक खाने में नहीं।',
        )}
      />
    );
  return (
    <>
      {l.combos.map(c => (
        <Card key={c.house}>
          <SectionHeader title={lkComboTitle(c, lang)} />
          {c.note && (
            <AppText variant="small" color={colors.textMuted}>
              {lkText(c.note, lang)}
            </AppText>
          )}
          {c.groups.map(g => (
            <LkGroupBlock key={g.planets.join('-')} g={g} lang={lang} />
          ))}
          {c.pairs.map(p => (
            <View key={p.planets.join('-')} style={styles.pair}>
              <View style={styles.row}>
                <AppText variant="bodyStrong" style={styles.flex}>
                  {lkText(p.title, lang)}
                </AppText>
                <Badge
                  label={
                    p.state === 'good'
                      ? bi(lang, 'Good', 'नेक')
                      : bi(lang, 'Troubled', 'मंदा')
                  }
                  tone={p.state === 'good' ? 'success' : 'danger'}
                />
              </View>
              <AppText variant="caption" color={colors.textMuted}>
                {lkPairSubtitle(p, lang)}
              </AppText>
              <AppText variant="small">{lkText(p.text, lang)}</AppText>
              {p.houseLine && (
                <AppText variant="small">
                  {lkHouseLine(p, c.house, lang)}
                </AppText>
              )}
              {p.things && (
                <AppText variant="caption" color={colors.textMuted}>
                  {bi(lang, 'Things of this pair: ', 'इस जोड़ी की चीज़ें: ')}
                  {lkText(p.things, lang)}
                </AppText>
              )}
              <AppText variant="caption" color={colors.textMuted}>
                {p.source}
              </AppText>
            </View>
          ))}
        </Card>
      ))}
    </>
  );
}

function LifeAreas({ l, lang }: PartProps) {
  return (
    <>
      <LkLinesCard
        title={bi(lang, 'Marriage', 'विवाह')}
        subtitle={lkMarriageYears(l.marriage.years, lang)}
        lines={l.marriage.lines.map(n => noteText(n, lang))}
        empty=""
      />
      <LkLinesCard
        title={bi(lang, 'Children', 'संतान')}
        lines={l.children.lines.map(n => noteText(n, lang))}
        empty=""
      />
      <LkLinesCard
        title={bi(
          lang,
          'Family practices for children',
          'संतान के लिए पारिवारिक उपाय',
        )}
        subtitle="AS p400–401"
        lines={l.children.practices.map(t => lkText(t, lang))}
        empty=""
      />
      <LkLinesCard
        title={bi(lang, 'Where money comes from', 'धन कहाँ से')}
        subtitle={bi(lang, 'Strongest first', 'सबसे मज़बूत पहले')}
        lines={[
          ...lkWealthLines(l.wealth, lang),
          ...l.wealth.notes.map(n => noteText(n, lang)),
        ]}
        empty={bi(lang, 'No source stands out.', 'कोई स्रोत खास नहीं।')}
      />
      <LkLinesCard
        title={bi(lang, 'Suitable work', 'अनुकूल काम')}
        subtitle="AS p417"
        lines={l.wealth.work.map(
          w => `${grahaName(w.planet, lang)} — ${lkText(w.area, lang)}`,
        )}
        empty={bi(
          lang,
          'No planet is clearly strong for work; see the planet readings.',
          'काम के लिए कोई ग्रह साफ़ मज़बूत नहीं; ग्रह फल देखें।',
        )}
      />
      <LkLinesCard
        title={bi(
          lang,
          'Health: areas to look after',
          'सेहत: ध्यान रखने की बातें',
        )}
        lines={[
          ...l.health.areas.map(
            a =>
              `${grahaName(a.planet, lang)} ${bi(
                lang,
                `(house ${a.house})`,
                `(खाना ${a.house})`,
              )} — ${lkText(a.area, lang)}`,
          ),
          ...l.health.notes.map(n => noteText(n, lang)),
        ]}
        empty=""
      />
      {l.health.areas.length === 0 && (
        <InfoNote
          text={bi(
            lang,
            'No planet is troubled in this chart, so no area stands out.',
            'इस टेवे में कोई ग्रह मंदा नहीं, इसलिए कोई खास बात नहीं।',
          )}
        />
      )}
      <LkLinesCard
        title={bi(lang, 'Household practices for health', 'सेहत के घरेलू उपाय')}
        subtitle="AS p427"
        lines={l.health.practices.map(t => lkText(t, lang))}
        empty=""
      />
    </>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
  pair: { gap: spacing.xxs, marginTop: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
});
