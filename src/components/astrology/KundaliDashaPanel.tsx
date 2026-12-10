import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Card,
  InfoNote,
  SectionHeader,
  SegmentedControl,
} from '@/components/common';
import type { Kundali } from '@/services/api/modules/astrology';
import { lordName } from '@/utils/dashaNow';
import { bi, KUNDALI_LANGS, KundaliLang } from '@/utils/kundaliYogas';
import { spacing } from '@/utils/theme';
import { DashaNowCard } from './DashaNowCard';
import { DashaTimeline } from './DashaTimeline';
import { YoginiDashaList } from './YoginiDashaList';

interface KundaliDashaPanelProps {
  kundali: Pick<Kundali, 'dashas' | 'yogini' | 'planets' | 'dashaMeanings'>;
  initialLang: KundaliLang;
  color: string;
}

/** The Dasha tab: what is running now with its reading, the Vimshottari timeline and Yogini dasha. */
export function KundaliDashaPanel({
  kundali: k,
  initialLang,
  color,
}: KundaliDashaPanelProps) {
  const [lang, setLang] = useState<KundaliLang>(initialLang);
  return (
    <View style={styles.gap}>
      <SegmentedControl
        segments={KUNDALI_LANGS}
        value={lang}
        onChange={setLang}
        color={color}
      />
      <DashaNowCard kundali={k} lang={lang} />
      <Card>
        <SectionHeader
          title={bi(lang, 'Vimshottari dasha', 'विंशोत्तरी दशा')}
          subtitle={bi(
            lang,
            'Pratyantars are shown for the running mahadasha',
            'प्रत्यन्तर चल रही महादशा के लिए दिखाए गए हैं',
          )}
        />
        <DashaTimeline dashas={k.dashas} />
      </Card>
      <Card>
        <SectionHeader
          title={bi(lang, 'Yogini dasha', 'योगिनी दशा')}
          subtitle={bi(
            lang,
            '8 yoginis, 36-year cycle, from the Moon’s nakshatra',
            '8 योगिनियाँ, 36 वर्ष का चक्र, चन्द्र नक्षत्र से',
          )}
        />
        <YoginiDashaList
          periods={k.yogini}
          lang={lang}
          lordLabel={l => lordName(k.dashaMeanings, l, lang)}
        />
      </Card>
      {k.dashaMeanings.notes.map(n => (
        <InfoNote key={n.text} text={bi(lang, n.text, n.textHi)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
});
