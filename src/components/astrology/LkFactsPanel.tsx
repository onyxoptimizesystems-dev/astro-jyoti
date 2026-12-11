import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { LkChart } from '@/services/api/modules/astrology';
import { grahaName } from '@/utils/kpPromises';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { housesLabel, noteText, planetList } from '@/utils/lalKitab';
import { spacing } from '@/utils/theme';
import { LkLinesCard } from './LkLinesCard';

/**
 * Chart-level Lal Kitab facts: chart type, eclipses, rin pitri, house groups, empty houses,
 * masnui, companion and rival planets, earlier/later enemies, and who to look after.
 */
export function LkFactsPanel({ lk, lang }: { lk: LkChart; lang: KundaliLang }) {
  const g = (c: Parameters<typeof grahaName>[0]) => grahaName(c, lang);
  const none = bi(lang, 'None in this chart', 'इस टेवे में नहीं');
  return (
    <View style={styles.gap}>
      <LkLinesCard
        title={bi(lang, 'Chart type', 'टेवे की किस्म')}
        lines={lk.chartKinds.map(n => noteText(n, lang))}
        empty={bi(lang, 'An ordinary chart', 'साधारण टेवा')}
      />
      <LkLinesCard
        title={bi(lang, 'Ancestral debt (rin pitri)', 'पितृ ऋण')}
        lines={lk.rinPitri.map(
          r =>
            `${bi(lang, r.en, r.hi)}: ${planetList(r.by, lang)} ${bi(lang, 'in', 'खाना')} ${r.house} (${r.source})`,
        )}
        empty={none}
      />
      <LkLinesCard
        title={bi(lang, 'Eclipse yogas', 'ग्रहण योग')}
        lines={lk.eclipses.map(n => noteText(n, lang))}
        empty={none}
      />
      <LkLinesCard
        title={bi(lang, 'Houses read together', 'साझे घर')}
        lines={[...lk.houseGroups, ...lk.emptyHouseRules].map(n => noteText(n, lang))}
        empty={none}
      />
      <LkLinesCard
        title={bi(lang, 'Artificial (masnui) planets', 'मसनूई ग्रह')}
        lines={lk.masnui.map(
          m => `${g(m.of[0])} + ${g(m.of[1])} → ${bi(lang, m.en, m.hi)} · ${housesLabel(m.house, lang)}`,
        )}
        empty={none}
      />
      <LkLinesCard
        title={bi(lang, 'Companions and rivals', 'साथी और बिनमुकाबिल ग्रह')}
        lines={[
          ...lk.sathi.map(([a, b]) =>
            bi(lang, `${g(a)} and ${g(b)} sit in each other's pakka ghar (sathi)`, `${g(a)} और ${g(b)} एक-दूसरे के पक्के घर में (साथी)`),
          ),
          ...lk.binmukabil.map(x =>
            bi(lang, `${g(x.pair[0])} and ${g(x.pair[1])} are set apart by ${g(x.enemy)}`, `${g(x.enemy)} ने ${g(x.pair[0])} और ${g(x.pair[1])} को अलग किया`),
          ),
        ]}
        empty={none}
      />
      <LkLinesCard
        title={bi(lang, 'Enemies: earlier house acts first', 'शत्रु: पहले घर वाला असर करे')}
        lines={lk.earlierLater.map(e =>
          bi(
            lang,
            `${g(e.earlier)} (${e.earlierHouse}) acts on ${g(e.later)} (${e.laterHouse})`,
            `${g(e.earlier)} (${e.earlierHouse}) का असर ${g(e.later)} (${e.laterHouse}) पर`,
          ),
        )}
        empty={none}
      />
      <LkLinesCard
        title={bi(lang, 'Look after', 'इनका ध्यान रखें')}
        lines={lk.scapegoats.map(s =>
          bi(
            lang,
            `${g(s.planet)} is weak: look after the things of ${planetList(s.passesTo, lang)}`,
            `${g(s.planet)} मंदा: ${planetList(s.passesTo, lang)} की चीज़ों का ध्यान रखें`,
          ),
        )}
        empty={none}
      />
      {lk.minorYears && (
        <LkLinesCard
          title={bi(lang, 'Minor chart: ruler of each year to 12', 'नाबालिग टेवा: 12 साल तक हर साल का ग्रह')}
          lines={lk.minorYears.map(
            y => `${bi(lang, 'Year', 'साल')} ${y.year}: ${housesLabel(y.house, lang)} · ${planetList(y.planets, lang)}`,
          )}
          empty={none}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
});
