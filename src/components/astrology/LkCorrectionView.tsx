import React from 'react';
import { StyleSheet, View } from 'react-native';
import { CheckSquare, Square } from 'lucide-react-native';
import {
  AppText,
  Card,
  ChipGroup,
  InfoNote,
  PressableScale,
  QueryView,
  SectionHeader,
  SkeletonReport,
} from '@/components/common';
import type { LalKitabCorrectionQuery } from '@/hooks/useLalKitabCorrection';
import type { LkCorrectionForm } from '@/hooks/useLkCorrectionAnswers';
import type { LkCorrection } from '@/services/api/modules/astrology';
import { grahaName } from '@/utils/kpPromises';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { lkText, noteText } from '@/utils/lalKitab';
import {
  LK_LIFE_OPTIONS,
  LK_LINE_OPTIONS,
  lkCandidateLines,
  lkMarkPlace,
  lkMoveLines,
} from '@/utils/lkCorrection';
import { lkOptions } from '@/utils/lkMakaan';
import { colors, moduleColors, spacing } from '@/utils/theme';
import { LkLinesCard } from './LkLinesCard';

const C = moduleColors.astrology;

interface LkCorrectionViewProps {
  query: LalKitabCorrectionQuery;
  form: LkCorrectionForm;
  lang: KundaliLang;
}

/** Lal Kitab P7: checks the chart against life and palm answers (lagna moved up to ±3 signs). */
export function LkCorrectionView({ query, form, lang }: LkCorrectionViewProps) {
  return (
    <QueryView query={query} skeleton={<SkeletonReport />}>
      {c => (
        <View style={styles.gap}>
          <Card>
            <SectionHeader
              title={bi(lang, 'Check your chart', 'अपनी कुंडली जाँचें')}
              subtitle={c.source}
            />
            <AppText variant="small">
              {bi(
                lang,
                'Tell us how life has gone for each planet’s relatives and things, and tick any palm marks you have. Your birth chart is compared with the lagna moved up to three signs either way.',
                'हर ग्रह के रिश्तेदारों और चीज़ों का हाल बताएँ और हथेली के जो निशान हों उन पर निशान लगाएँ। आपकी जन्म कुंडली को लग्न तीन राशि तक आगे-पीछे करके मिलाया जाता है।',
              )}
            </AppText>
          </Card>
          <ResultCards c={c} lang={lang} />
          <LifeCard c={c} form={form} lang={lang} />
          <PalmCard c={c} form={form} lang={lang} />
          {c.readings.length > 0 && (
            <LkLinesCard
              title={bi(
                lang,
                'Your palm marks mean',
                'आपके हस्त निशानों का फल',
              )}
              subtitle="AS p62"
              lines={c.readings.map(
                r => `${lkText(r.name, lang)}: ${lkText(r.meaning, lang)}`,
              )}
              empty=""
            />
          )}
          {c.notes.map(n => (
            <InfoNote key={n.code} text={noteText(n, lang)} />
          ))}
        </View>
      )}
    </QueryView>
  );
}

interface PartProps {
  c: LkCorrection;
  lang: KundaliLang;
}

function ResultCards({ c, lang }: PartProps) {
  const moves = lkMoveLines(c, lang);
  return (
    <>
      <LkLinesCard
        title={bi(lang, 'Which chart fits', 'कौन सी कुंडली मेल खाती है')}
        subtitle={c.verdict ? lkText(c.verdict, lang) : undefined}
        lines={lkCandidateLines(c, lang)}
        empty={bi(
          lang,
          'Answer a few questions below to see which chart fits.',
          'कौन सी कुंडली मेल खाती है यह देखने के लिए नीचे कुछ सवालों के जवाब दें।',
        )}
      />
      {moves.length > 0 && (
        <LkLinesCard
          title={bi(
            lang,
            'How the planets move in that chart',
            'उस कुंडली में ग्रह कहाँ जाते हैं',
          )}
          subtitle={bi(
            lang,
            '✓ fits your answers · ✗ does not',
            '✓ जवाबों से मेल · ✗ मेल नहीं',
          )}
          lines={moves}
          empty=""
        />
      )}
    </>
  );
}

function LifeCard({ c, form, lang }: PartProps & { form: LkCorrectionForm }) {
  return (
    <Card>
      <SectionHeader
        title={bi(lang, 'Your life so far', 'अब तक का जीवन')}
        subtitle={bi(
          lang,
          'Answer what you know; leave the rest.',
          'जो पता हो वही बताएँ; बाकी छोड़ दें।',
        )}
      />
      {c.questions.map(q => (
        <View key={q.planet} style={styles.question}>
          <AppText variant="small" weight="600">
            {`${grahaName(q.planet, lang)}: ${lkText(q.areas, lang)}`}
          </AppText>
          {q.signs && (
            <AppText variant="caption" color={colors.textMuted}>
              {`${bi(lang, 'Signs of trouble', 'परेशानी की निशानी')}: ${lkText(
                q.signs,
                lang,
              )}`}
            </AppText>
          )}
          <ChipGroup
            options={lkOptions(LK_LIFE_OPTIONS, lang)}
            value={form.life[q.planet] ?? null}
            onChange={v => form.setLife(q.planet, v)}
            color={C.main}
          />
        </View>
      ))}
    </Card>
  );
}

function PalmCard({ c, form, lang }: PartProps & { form: LkCorrectionForm }) {
  return (
    <Card>
      <SectionHeader
        title={bi(lang, 'Marks on your palm', 'हथेली के निशान')}
        subtitle={`${bi(
          lang,
          'Tick what you see',
          'जो दिखे उस पर निशान लगाएँ',
        )} · AS p62`}
      />
      <AppText variant="small" weight="600" style={styles.label}>
        {bi(lang, 'Rahu and Ketu line', 'राहु-केतु की रेखा')}
      </AppText>
      <ChipGroup
        options={lkOptions(LK_LINE_OPTIONS, lang)}
        value={form.line ?? null}
        onChange={form.setLine}
        color={C.main}
      />
      {form.line && (
        <AppText variant="caption" color={colors.textMuted} style={styles.line}>
          {lkText(c.lines.find(l => l.code === form.line)!.text, lang)}
        </AppText>
      )}
      <AppText variant="small" weight="600" style={styles.label}>
        {bi(lang, 'Special marks', 'ख़ास निशान')}
      </AppText>
      {c.marks.map(m => {
        const on = form.marks.includes(m.code);
        const Icon = on ? CheckSquare : Square;
        return (
          <PressableScale
            key={m.code}
            onPress={() => form.toggleMark(m.code)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
            style={styles.check}
          >
            <Icon size={18} color={on ? C.main : colors.textMuted} />
            <View style={styles.checkText}>
              <AppText variant="small">{lkText(m.name, lang)}</AppText>
              <AppText variant="caption" color={colors.textMuted}>
                {lkMarkPlace(m, lang)}
              </AppText>
            </View>
          </PressableScale>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
  line: { marginTop: spacing.xs },
  label: { marginTop: spacing.md, marginBottom: spacing.xs },
  question: { marginTop: spacing.md, gap: spacing.xs },
  check: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  checkText: { flex: 1 },
});
