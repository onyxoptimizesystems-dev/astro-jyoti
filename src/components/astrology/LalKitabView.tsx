import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppText,
  Card,
  ChipGroup,
  InfoNote,
  QueryView,
  SectionHeader,
  SkeletonReport,
} from '@/components/common';
import type { LalKitabQuery } from '@/hooks/useLalKitab';
import type { LkChart } from '@/services/api/modules/astrology';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import {
  aspectRows,
  birthChartPlacements,
  lkChartView,
  LkSection,
  noteText,
  relationRows,
  summaryRows,
} from '@/utils/lalKitab';
import { colors, moduleColors, spacing } from '@/utils/theme';
import { DataTable } from './DataTable';
import { DetailList } from './DetailList';
import { KundaliChart } from './KundaliChart';
import { LkFactsPanel } from './LkFactsPanel';
import { LkHouseList } from './LkHouseList';
import { LkPlanetCard } from './LkPlanetCard';

const C = moduleColors.astrology;
type ChartChoice = 'birth' | 'moon';

interface LalKitabViewProps {
  query: LalKitabQuery;
  section: LkSection;
  lang: KundaliLang;
}

/** The Lal Kitab sub-module: fixed-house chart and its grammar facts. Never mixed with Vedic or KP. */
export function LalKitabView({ query, section, lang }: LalKitabViewProps) {
  return (
    <QueryView query={query} skeleton={<SkeletonReport />}>
      {lk => (
        <View style={styles.gap}>
          {section === 'chart' && <ChartPart lk={lk} lang={lang} />}
          {section === 'planets' &&
            lk.planets.map(p => <LkPlanetCard key={p.code} planet={p} lang={lang} />)}
          {section === 'houses' && (
            <Card>
              <SectionHeader
                title={bi(lang, 'The 12 fixed houses', '12 पक्के खाने')}
                subtitle={bi(lang, 'House 1 is always Aries', 'खाना 1 हमेशा मेष')}
              />
              <LkHouseList houses={lk.houses} lang={lang} />
            </Card>
          )}
          {section === 'drishti' && <DrishtiPart lk={lk} lang={lang} />}
          {section === 'facts' && <LkFactsPanel lk={lk} lang={lang} />}
          {lk.notes.map(n => (
            <InfoNote key={n.code} text={noteText(n, lang)} />
          ))}
        </View>
      )}
    </QueryView>
  );
}

function ChartPart({ lk, lang }: { lk: LkChart; lang: KundaliLang }) {
  const [choice, setChoice] = useState<ChartChoice>('birth');
  const placed = choice === 'birth' ? birthChartPlacements(lk) : lk.moonChart;
  return (
    <>
      <ChipGroup
        options={[
          { value: 'birth' as const, label: bi(lang, 'Birth chart', 'जन्म कुंडली') },
          { value: 'moon' as const, label: bi(lang, 'Moon chart', 'चंद्र कुंडली') },
        ]}
        value={choice}
        onChange={setChoice}
        color={C.main}
      />
      <Card style={styles.center}>
        <KundaliChart
          chart={lkChartView(placed)}
          firstHouseLabel={choice === 'birth' ? 'LAL KITAB' : 'CHANDRA'}
        />
        <AppText variant="caption" color={colors.textMuted} align="center">
          {bi(
            lang,
            'Fixed houses: house 1 is Aries, each number is the house; signs are not read',
            'पक्के खाने: खाना 1 मेष, हर अंक खाने का नंबर है; राशि नहीं देखी जाती',
          )}
        </AppText>
      </Card>
      <Card>
        <SectionHeader title={bi(lang, 'At a glance', 'एक नज़र में')} />
        <DetailList rows={summaryRows(lk, lang)} />
      </Card>
      {lk.chartKinds.length > 0 && (
        <Card>
          <SectionHeader title={bi(lang, 'Chart type', 'टेवे की किस्म')} />
          {lk.chartKinds.map(n => (
            <AppText key={n.code} variant="small" style={styles.line}>
              • {noteText(n, lang)}
            </AppText>
          ))}
        </Card>
      )}
    </>
  );
}

function DrishtiPart({ lk, lang }: { lk: LkChart; lang: KundaliLang }) {
  return (
    <>
      <Card>
        <SectionHeader
          title={bi(lang, 'Aspects (drishti)', 'दृष्टि')}
          subtitle={bi(lang, '100%, 50% and 25% aspects (AS p27–29)', '100%, 50%, 25% दृष्टि (AS p27–29)')}
        />
        <DataTable
          headers={[bi(lang, 'Houses', 'खाने'), '%', bi(lang, 'From', 'से'), bi(lang, 'On', 'पर')]}
          rows={aspectRows(lk, lang)}
          flex={[0.9, 0.6, 1.3, 1.3]}
        />
      </Card>
      <Card>
        <SectionHeader
          title={bi(lang, 'Relations between planets', 'ग्रहों का आपसी रिश्ता')}
          subtitle={bi(
            lang,
            'Help, clash, foundation, deceit, shared wall, sudden hit (AS p30–31)',
            'मदद, टकराव, बुनियाद, धोखा, साझी दीवार, अचानक चोट (AS p30–31)',
          )}
        />
        <DataTable
          headers={[bi(lang, 'Planets', 'ग्रह'), bi(lang, 'Kind', 'किस्म'), '']}
          rows={relationRows(lk, lang)}
          flex={[1, 1, 1.4, 0.8]}
        />
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
  center: { alignItems: 'center', gap: spacing.sm },
  line: { marginTop: spacing.xxs },
});
