import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import {
  AppText,
  Button,
  Card,
  ChipGroup,
  IconButton,
  InfoNote,
  QueryView,
  SectionHeader,
  SkeletonReport,
} from '@/components/common';
import type { LkRemedyTracker } from '@/hooks/useLkRemedyTracker';
import type { LalKitabVarshphalQuery } from '@/hooks/useLalKitabVarshphal';
import type { LkVarshphal } from '@/services/api/modules/astrology';
import { grahaName } from '@/utils/kpPromises';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { lkChartView, lkText, noteText, planetList } from '@/utils/lalKitab';
import {
  LK_MAX_AGE,
  LK_MIN_AGE,
  lkPeakMonthTitle,
  lkYearMoves,
  lkYearRange,
  lkYearTitle,
  stepLkAge,
} from '@/utils/lkVarshphal';
import { colors, moduleColors, spacing } from '@/utils/theme';
import { KundaliChart } from './KundaliChart';
import { LkLinesCard } from './LkLinesCard';
import { LkRemedyCard } from './LkRemedyCard';
import { remedyAction } from './LkRemediesView';

const C = moduleColors.astrology;
type ChartChoice = 'year' | 'moon';

interface LkVarshphalViewProps {
  query: LalKitabVarshphalQuery;
  lang: KundaliLang;
  tracker: LkRemedyTracker;
  /** Show another year of life; undefined = the year running now. */
  onAge: (age: number | undefined) => void;
}

/** Lal Kitab varshphal (P4): one year of life — its chart, timing, travel and remedies. */
export function LkVarshphalView({
  query,
  lang,
  tracker,
  onAge,
}: LkVarshphalViewProps) {
  return (
    <QueryView query={query} skeleton={<SkeletonReport />}>
      {v => (
        <View style={styles.gap}>
          <YearPicker v={v} lang={lang} onAge={onAge} />
          <YearChart v={v} lang={lang} />
          <Timing v={v} lang={lang} />
          <Travel v={v} lang={lang} />
          <InfoNote text={noteText(v.tithi, lang)} />
          <Mahadasha v={v} lang={lang} />
          <Remedies v={v} lang={lang} tracker={tracker} />
          <LkLinesCard
            title={bi(lang, 'About varshphal', 'वर्षफल के बारे में')}
            lines={v.notes.map(n => noteText(n, lang))}
            empty=""
          />
        </View>
      )}
    </QueryView>
  );
}

interface PartProps {
  v: LkVarshphal;
  lang: KundaliLang;
}

function YearPicker({
  v,
  lang,
  onAge,
}: PartProps & Pick<LkVarshphalViewProps, 'onAge'>) {
  return (
    <Card>
      <View style={styles.picker}>
        <IconButton
          icon={ChevronLeft}
          accessibilityLabel={bi(lang, 'Previous year', 'पिछला साल')}
          onPress={() => onAge(stepLkAge(v.age, -1))}
          disabled={v.age <= LK_MIN_AGE}
        />
        <View style={styles.pickerText}>
          <AppText variant="bodyStrong" align="center">
            {lkYearTitle(v, lang)}
          </AppText>
          <AppText variant="caption" color={colors.textMuted} align="center">
            {lkYearRange(v.from, v.to)}
          </AppText>
        </View>
        <IconButton
          icon={ChevronRight}
          accessibilityLabel={bi(lang, 'Next year', 'अगला साल')}
          onPress={() => onAge(stepLkAge(v.age, 1))}
          disabled={v.age >= LK_MAX_AGE}
        />
      </View>
      {v.age !== v.currentAge && (
        <Button
          title={bi(lang, 'Back to this year', 'इस साल पर लौटें')}
          variant="ghost"
          size="sm"
          onPress={() => onAge(undefined)}
        />
      )}
    </Card>
  );
}

function YearChart({ v, lang }: PartProps) {
  const [choice, setChoice] = useState<ChartChoice>('year');
  const placed = choice === 'year' ? v.planets : v.moonChart;
  return (
    <>
      <ChipGroup
        options={[
          {
            value: 'year' as const,
            label: bi(lang, 'Year chart', 'वर्ष कुंडली'),
          },
          {
            value: 'moon' as const,
            label: bi(lang, 'Moon chart', 'चंद्र कुंडली'),
          },
        ]}
        value={choice}
        onChange={setChoice}
        color={C.main}
      />
      <Card style={styles.center}>
        <KundaliChart
          chart={lkChartView(placed)}
          firstHouseLabel={choice === 'year' ? `VARSH ${v.age}` : 'CHANDRA'}
        />
        <AppText variant="caption" color={colors.textMuted} align="center">
          {bi(
            lang,
            'Each planet moves from its birth house by the 120-year table',
            '120 साल की तालिका से हर ग्रह जन्म के खाने से नए खाने में जाता है',
          )}
        </AppText>
      </Card>
      <LkLinesCard
        title={bi(lang, 'Moves this year', 'इस साल की चाल')}
        subtitle={bi(
          lang,
          'Birth house → year house',
          'जन्म का खाना → साल का खाना',
        )}
        lines={lkYearMoves(v, lang)}
        empty=""
      />
    </>
  );
}

function Timing({ v, lang }: PartProps) {
  const f = v.fortune;
  return (
    <>
      <Card>
        <SectionHeader
          title={bi(lang, 'Planet of these years', 'इन सालों का ग्रह')}
          subtitle={`${grahaName(v.ruler.planet, lang)} · AS p67`}
        />
        <AppText variant="small">{lkText(v.ruler.text, lang)}</AppText>
      </Card>
      <Card>
        <SectionHeader
          title={bi(lang, 'Month of peak effect', 'सबसे ज़्यादा असर का महीना')}
          subtitle={lkPeakMonthTitle(v, lang)}
        />
        <AppText variant="small">{lkText(v.peakMonth.text, lang)}</AppText>
        <AppText variant="caption" color={colors.textMuted} style={styles.line}>
          {bi(
            lang,
            `Book's month for house ${v.peakMonth.month}: ${v.peakMonth.indian.en} (AS p68)`,
            `खाना ${v.peakMonth.month} का महीना: ${v.peakMonth.indian.hi} (AS p68)`,
          )}
        </AppText>
      </Card>
      <LkLinesCard
        title={bi(lang, 'Fortune planet this year', 'इस साल का भाग्य ग्रह')}
        lines={[lkText(f, lang)]}
        empty=""
      />
      <LkLinesCard
        title={bi(lang, 'Deceit planet', 'धोखे का ग्रह')}
        subtitle={planetList(v.deceit.planets, lang)}
        lines={v.deceit.notes.map(n => noteText(n, lang))}
        empty=""
      />
    </>
  );
}

function Travel({ v, lang }: PartProps) {
  const t = v.travel;
  const lines = [lkText(t.text, lang)];
  if (t.avoid)
    lines.push(
      bi(
        lang,
        `Avoid setting out on ${t.avoid.days.en}, or towards the ${t.avoid.direction.en}.`,
        `${t.avoid.days.hi} को या ${t.avoid.direction.hi} दिशा में यात्रा शुरू न करें।`,
      ),
    );
  return (
    <LkLinesCard
      title={bi(lang, 'Travel this year', 'इस साल की यात्रा')}
      subtitle={bi(
        lang,
        `Ketu in house ${t.ketuHouse} of the year chart · ${t.source}`,
        `वर्ष कुंडली में केतु खाना ${t.ketuHouse} में · ${t.source}`,
      )}
      lines={lines}
      empty=""
    />
  );
}

function Mahadasha({ v, lang }: PartProps) {
  const m = v.mahadasha;
  const lines = m.immune
    ? [
        bi(
          lang,
          'By the book, this chart does not run a Lal Kitab mahadasha, because:',
          'किताब के अनुसार इस टेवे में लाल किताब महादशा नहीं चलती, क्योंकि:',
        ),
        ...m.reasons.map(n => noteText(n, lang)),
      ]
    : m.watch.map(w => lkText(w.text, lang));
  return (
    <LkLinesCard
      title={bi(lang, 'Mahadasha watch', 'महादशा पर नज़र')}
      subtitle={bi(
        lang,
        'Lal Kitab periods, not Vedic dasha · AS p38–41',
        'लाल किताब की दशा, वैदिक नहीं · AS p38–41',
      )}
      lines={lines}
      empty={bi(
        lang,
        'No planet in this chart is likely to run a troubled period.',
        'इस टेवे में किसी ग्रह की मंदी दशा की संभावना नहीं दिखती।',
      )}
    />
  );
}

function Remedies({
  v,
  lang,
  tracker,
}: PartProps & { tracker: LkRemedyTracker }) {
  const r = v.remedies;
  const action = remedyAction(tracker, lang, new Date());
  return (
    <>
      <SectionHeader
        title={bi(lang, "This year's remedies", 'इस साल के उपाय')}
        subtitle={bi(
          lang,
          'From the year chart, in order',
          'वर्ष कुंडली से, क्रम से',
        )}
      />
      {r.notes.map(n => (
        <InfoNote key={n.code} text={noteText(n, lang)} />
      ))}
      {r.active.map((p, i) => (
        <LkRemedyCard
          key={p.code}
          pick={p}
          lang={lang}
          order={i + 1}
          action={action(p)}
        />
      ))}
      {r.quick.length > 0 && (
        <SectionHeader
          title={bi(lang, 'Quick help', 'तुरंत मदद')}
          subtitle={bi(
            lang,
            'Effect in hours; use when the signs show',
            'असर घंटों में; निशानी दिखे तब',
          )}
        />
      )}
      {r.quick.map(p => (
        <LkRemedyCard key={p.code} pick={p} lang={lang} />
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
  center: { alignItems: 'center', gap: spacing.sm },
  picker: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  pickerText: { flex: 1, gap: spacing.xxs },
  line: { marginTop: spacing.xs },
});
