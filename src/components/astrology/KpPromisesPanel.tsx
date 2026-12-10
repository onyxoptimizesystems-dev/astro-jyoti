import React from 'react';
import { StyleSheet, View } from 'react-native';
import { InfoNote, SectionHeader, SegmentedControl } from '@/components/common';
import type { KpPromises } from '@/services/api/modules/astrology';
import { bi, KUNDALI_LANGS, KundaliLang } from '@/utils/kundaliYogas';
import { moduleColors, spacing } from '@/utils/theme';
import { KpPromiseCard } from './KpPromiseCard';

interface KpPromisesPanelProps {
  data: KpPromises;
  lang: KundaliLang;
  /** Shows an English / Hindi switch when given. */
  onLangChange?: (lang: KundaliLang) => void;
}

/** KP promises for each life matter, with an English / Hindi switch. */
export function KpPromisesPanel({
  data,
  lang,
  onLangChange,
}: KpPromisesPanelProps) {
  return (
    <View style={styles.gap}>
      <SectionHeader
        title={bi(lang, 'Promises', 'वादा (योग)')}
        subtitle={bi(
          lang,
          'Is each matter promised by its cusp sub lord?',
          'क्या भाव का उप-स्वामी इस विषय का वादा करता है?',
        )}
      />
      {onLangChange && (
        <SegmentedControl
          segments={KUNDALI_LANGS}
          value={lang}
          onChange={onLangChange}
          color={moduleColors.astrology.main}
        />
      )}
      {data.promises.map(p => (
        <KpPromiseCard key={p.matter} promise={p} lang={lang} />
      ))}
      {data.notes.map(n => (
        <InfoNote key={n.text} text={bi(lang, n.text, n.textHi)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
});
