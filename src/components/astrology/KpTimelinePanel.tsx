import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppText,
  Badge,
  Card,
  ChipGroup,
  InfoNote,
  SectionHeader,
} from '@/components/common';
import type { KpTimeline } from '@/services/api/modules/astrology';
import { kpSourceLine } from '@/utils/kpPromises';
import {
  KP_STRENGTH_BADGES,
  kpNowLine,
  kpPeriodLine,
  kpRangeLine,
  kpWindowNotes,
} from '@/utils/kpTimeline';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { colors, moduleColors, spacing } from '@/utils/theme';

interface KpTimelinePanelProps {
  matters: readonly { value: string; label: string }[];
  matter: string;
  onMatterChange: (matter: string) => void;
  lang: KundaliLang;
  /** The timeline view for the chosen matter (a QueryView). */
  children: React.ReactNode;
}

/** "When?" section: a matter picker above the timeline for that matter. */
export function KpTimelinePanel({
  matters,
  matter,
  onMatterChange,
  lang,
  children,
}: KpTimelinePanelProps) {
  return (
    <View style={styles.gap}>
      <SectionHeader
        title={bi(lang, 'When?', 'कब?')}
        subtitle={bi(
          lang,
          'Dasa periods whose lords all signify the matter',
          'वे दशा काल जिनके तीनों स्वामी इस विषय के कारक हैं',
        )}
      />
      <ChipGroup
        options={matters}
        value={matter}
        onChange={onMatterChange}
        color={moduleColors.astrology.main}
        scroll
      />
      {children}
    </View>
  );
}

interface KpTimelineViewProps {
  data: KpTimeline;
  lang: KundaliLang;
}

/** The running period, the next windows and the notes for one matter. */
export function KpTimelineView({ data: t, lang }: KpTimelineViewProps) {
  const now = kpNowLine(t, lang);
  return (
    <View style={styles.gap}>
      {now && (
        <AppText variant="small" color={colors.textSecondary}>
          {now}
        </AppText>
      )}
      {t.windows.length === 0 && (
        <InfoNote
          text={bi(
            lang,
            t.status === 'not-promised'
              ? 'The chart does not clearly promise this matter, so no periods are listed.'
              : 'No matching period in the next 25 years.',
            t.status === 'not-promised'
              ? 'कुंडली में इस विषय का स्पष्ट योग नहीं है, इसलिए कोई काल नहीं दिखाया गया।'
              : 'अगले 25 वर्षों में कोई मेल खाता काल नहीं।',
          )}
        />
      )}
      {t.windows.map(w => {
        const badge = KP_STRENGTH_BADGES[w.strength];
        return (
          <Card key={`${w.start}-${w.antara}`} style={styles.card}>
            <View style={styles.head}>
              <AppText variant="body" weight="600" style={styles.flex}>
                {kpRangeLine(w)}
              </AppText>
              <Badge label={bi(lang, badge.en, badge.hi)} tone={badge.tone} />
            </View>
            <AppText variant="small" color={colors.textSecondary}>
              {kpPeriodLine(w, lang)} · {bi(lang, 'houses', 'भाव')}{' '}
              {w.covers.join(', ')}
            </AppText>
            {kpWindowNotes(w, lang).map(n => (
              <AppText key={n} variant="caption" color={colors.textMuted}>
                {n}
              </AppText>
            ))}
          </Card>
        );
      })}
      {t.notes.map(n => (
        <InfoNote key={n.text} text={bi(lang, n.text, n.textHi)} />
      ))}
      <AppText variant="caption" color={colors.textMuted}>
        {kpSourceLine(t.source, lang)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.sm },
  card: { gap: spacing.xs },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
});
