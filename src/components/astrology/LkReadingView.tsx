import React from 'react';
import { StyleSheet, View } from 'react-native';
import { InfoNote, QueryView, SkeletonReport } from '@/components/common';
import type { LalKitabPredictionsQuery } from '@/hooks/useLalKitabPredictions';
import type { LkNote, LkPredictions } from '@/services/api/modules/astrology';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { khanaTitle, LkSection, noteText } from '@/utils/lalKitab';
import { spacing } from '@/utils/theme';
import { LkGrahPhalCard } from './LkGrahPhalCard';
import { LkLinesCard } from './LkLinesCard';

interface LkReadingViewProps {
  query: LalKitabPredictionsQuery;
  section: LkSection;
  lang: KundaliLang;
}

/** Lal Kitab readings (P2): the summary cards, the nine planet readings or the twelve house readings. */
export function LkReadingView({ query, section, lang }: LkReadingViewProps) {
  return (
    <QueryView query={query} skeleton={<SkeletonReport />}>
      {pr => (
        <View style={styles.gap}>
          {section === 'reading' && <Summary pr={pr} lang={lang} />}
          {section === 'planetReadings' &&
            pr.grahPhal.map(p => <LkGrahPhalCard key={p.code} phal={p} lang={lang} />)}
          {section === 'houseReadings' &&
            pr.khanaPhal.map(h => (
              <LkLinesCard
                key={h.house}
                title={khanaTitle(h.house, h.planets, lang)}
                lines={lines(h.lines, lang)}
                empty=""
              />
            ))}
          {pr.notes.map(n => (
            <InfoNote key={n.code} text={noteText(n, lang)} />
          ))}
        </View>
      )}
    </QueryView>
  );
}

const lines = (notes: LkNote[], lang: KundaliLang) => notes.map(n => noteText(n, lang));

function Summary({ pr, lang }: { pr: LkPredictions; lang: KundaliLang }) {
  const none = bi(lang, 'None in this chart', 'इस टेवे में नहीं');
  return (
    <>
      <LkLinesCard
        title={bi(lang, 'Chart in brief', 'कुंडली सार')}
        subtitle={bi(lang, 'The chart in a few lines', 'कुछ पंक्तियों में टेवा')}
        lines={lines(pr.saar, lang)}
        empty={none}
      />
      <LkLinesCard
        title={bi(lang, 'Fortune', 'किस्मत')}
        subtitle={bi(lang, 'Planet of fortune and when it wakes', 'किस्मत का ग्रह और कब जागे')}
        lines={lines(pr.kismat, lang)}
        empty={none}
      />
      <LkLinesCard
        title={bi(lang, 'Deceit', 'धोखे के ग्रह')}
        lines={lines(pr.dhokha, lang)}
        empty={none}
      />
      <LkLinesCard
        title={bi(lang, 'Sleeping planets and houses', 'सोये ग्रह और घर')}
        lines={lines(pr.soya, lang)}
        empty={none}
      />
      <LkLinesCard
        title={bi(lang, 'Who looks at whom', 'किसकी नज़र किस पर')}
        lines={lines(pr.drishti, lang)}
        empty={none}
      />
    </>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
});
