import React from 'react';
import { StyleSheet, View } from 'react-native';
import { InfoNote, QueryView, SkeletonReport } from '@/components/common';
import type { LalKitabMindQuery } from '@/hooks/useLalKitabMind';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { noteText } from '@/utils/lalKitab';
import { lkMindHouseLines, lkMindHouseTitle, lkMindLine } from '@/utils/lkMind';
import { spacing } from '@/utils/theme';
import { LkLinesCard } from './LkLinesCard';

interface LkMindViewProps {
  query: LalKitabMindQuery;
  lang: KundaliLang;
}

/** Lal Kitab P8: the mind profile from the brain houses of the chart's occupied houses. */
export function LkMindView({ query, lang }: LkMindViewProps) {
  return (
    <QueryView query={query} skeleton={<SkeletonReport />}>
      {m => (
        <View style={styles.gap}>
          <LkLinesCard
            title={bi(
              lang,
              'Your strongest qualities',
              'आपकी सबसे पक्की शक्तियाँ',
            )}
            subtitle={bi(
              lang,
              'Where a brain house’s own planet sits in its house',
              'जहाँ दिमाग़ी खाने का अपना ग्रह उसी खाने में बैठा है',
            )}
            lines={m.strong.map(q => lkMindLine(q, lang))}
            empty={bi(
              lang,
              'No planet sits in its own brain house; every quality below still applies.',
              'कोई ग्रह अपने दिमाग़ी खाने में नहीं बैठा; नीचे की सभी शक्तियाँ फिर भी लागू हैं।',
            )}
          />
          {m.houses.map(h => (
            <LkLinesCard
              key={h.house}
              title={lkMindHouseTitle(h, lang)}
              subtitle={m.source}
              lines={lkMindHouseLines(h, lang)}
              empty=""
            />
          ))}
          {m.notes.map(n => (
            <InfoNote key={n.code} text={noteText(n, lang)} />
          ))}
        </View>
      )}
    </QueryView>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
});
