import React from 'react';
import { StyleSheet, View } from 'react-native';
import { RefreshCw } from 'lucide-react-native';
import {
  AppText,
  Button,
  Card,
  Divider,
  InfoNote,
  SectionHeader,
} from '@/components/common';
import type {
  GrahaCode,
  KpRulingPlanets,
} from '@/services/api/modules/astrology';
import { grahaName, kpSourceLine } from '@/utils/kpPromises';
import {
  lagnaWindowLine,
  rulerFlags,
  rulerRoleLine,
  rulingAtLine,
  rulingDayLine,
} from '@/utils/kpRuling';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { colors, spacing } from '@/utils/theme';

/** How many lagna times to list; the rest are minutes apart and add little. */
const LAGNA_ROWS = 6;
/** Width of the graha-name column, so the role lines line up. */
const NAME_WIDTH = 72;

interface KpRulingPanelProps {
  data: KpRulingPlanets;
  lang: KundaliLang;
  /** Whether the device location was used (else the server judged at its default place). */
  usedDevice: boolean;
  /** The matter picked under "When?" and its significators that are Ruling Planets. */
  matterTitle: string | null;
  fruitful: GrahaCode[] | null;
  onRefresh: () => void;
  refreshing: boolean;
}

/** KP Ruling Planets now: who rules the moment, fruitful significators, good days and times. */
export function KpRulingPanel({
  data,
  lang,
  usedDevice,
  matterTitle,
  fruitful,
  onRefresh,
  refreshing,
}: KpRulingPanelProps) {
  const atDate = data.at.split('T')[0];
  return (
    <Card style={styles.gap}>
      <SectionHeader
        title={bi(lang, 'Ruling planets now', 'शासक ग्रह — अभी')}
        subtitle={rulingAtLine(data, lang)}
      />
      {!usedDevice && (
        <AppText variant="caption" color={colors.textMuted}>
          {bi(
            lang,
            'Location is off, so this is judged at the place shown.',
            'लोकेशन बंद है, इसलिए ऊपर दिखाए स्थान पर गणना की गई है।',
          )}
        </AppText>
      )}
      {data.rulers.map(r => (
        <View key={r.graha} style={styles.row}>
          <AppText
            variant="body"
            weight="600"
            color={r.rejected ? colors.textMuted : colors.text}
            style={styles.name}
          >
            {grahaName(r.graha, lang)}
          </AppText>
          <View style={styles.flex}>
            <AppText variant="small" color={colors.textSecondary}>
              {rulerRoleLine(r, lang)}
            </AppText>
            {rulerFlags(r, lang).map(f => (
              <AppText key={f} variant="caption" color={colors.warning}>
                {f}
              </AppText>
            ))}
          </View>
        </View>
      ))}
      {matterTitle && fruitful && (
        <>
          <Divider />
          <AppText variant="small" weight="600">
            {bi(
              lang,
              `Fruitful for ${matterTitle}`,
              `${matterTitle} के लिए फलदायी`,
            )}
          </AppText>
          <AppText variant="small" color={colors.textSecondary}>
            {fruitful.length
              ? fruitful.map(g => grahaName(g, lang)).join(', ')
              : bi(
                  lang,
                  'None of its significators is a Ruling Planet right now.',
                  'अभी इसका कोई कारक शासक ग्रह नहीं है।',
                )}
          </AppText>
        </>
      )}
      {data.days.length > 0 && (
        <>
          <Divider />
          <AppText variant="small" weight="600">
            {bi(lang, 'Days ruled by these planets', 'इन ग्रहों के दिन')}
          </AppText>
          {data.days.map(d => (
            <AppText key={d.date} variant="small" color={colors.textSecondary}>
              • {rulingDayLine(d, lang)}
            </AppText>
          ))}
        </>
      )}
      {data.lagnaWindows.length > 0 && (
        <>
          <Divider />
          <AppText variant="small" weight="600">
            {bi(
              lang,
              'Lagna times in the next 24 hours',
              'अगले 24 घंटों में लग्न समय',
            )}
          </AppText>
          {data.lagnaWindows.slice(0, LAGNA_ROWS).map(w => (
            <AppText key={w.start} variant="small" color={colors.textSecondary}>
              • {lagnaWindowLine(w, atDate, lang)}
            </AppText>
          ))}
        </>
      )}
      {data.notes.map(n => (
        <InfoNote key={n.text} text={bi(lang, n.text, n.textHi)} />
      ))}
      <AppText variant="caption" color={colors.textMuted}>
        {kpSourceLine(data.source, lang)}
      </AppText>
      <Button
        title={bi(lang, 'Refresh', 'फिर से देखें')}
        icon={RefreshCw}
        variant="outline"
        size="sm"
        loading={refreshing}
        onPress={onRefresh}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  name: { width: NAME_WIDTH },
  flex: { flex: 1 },
});
