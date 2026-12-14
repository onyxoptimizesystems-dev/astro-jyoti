import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Sun,
} from 'lucide-react-native';
import {
  AppText,
  Card,
  Divider,
  FadeInView,
  HeroHeader,
  IconButton,
  InfoNote,
  QueryView,
  Screen,
  SectionHeader,
  SkeletonReport,
  StatTile,
} from '@/components/common';
import {
  ChartLegend,
  DetailList,
  KundaliChart,
  LanguageSwitch,
  PlanetRow,
} from '@/components/astrology';
import { chartMarks } from '@/utils/kundaliCharts';
import { useLanguage } from '@/hooks/useLanguage';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import { useGetVarshphalQuery } from '@/services/api/modules/astrology';
import {
  officerRows,
  varshphalBounds,
  varshphalRows,
} from '@/utils/kundaliSystems';
import { bi } from '@/utils/kundaliYogas';
import { DISCLAIMER, DISCLAIMER_HI } from '@/utils/modules';
import { colors, moduleColors, spacing } from '@/utils/theme';
import { vedicName } from '@/utils/vedicNames';

const C = moduleColors.astrology;

export function VarshphalScreen({
  route,
}: MainScreenProps<typeof ROUTES.VARSHPHAL>) {
  const { profileId } = route.params;
  const [lang] = useLanguage();
  /** Undefined until the user steps: the backend then picks the running year. */
  const [year, setYear] = useState<number>();
  const query = useGetVarshphalQuery({ profileId, year });
  // The last loaded year keeps the stepper usable while a new year loads or fails.
  const last = query.data;
  const shown = year ?? last?.year;
  const bounds = last ? varshphalBounds(last) : null;
  const step = (by: number) => shown !== undefined && setYear(shown + by);

  return (
    <Screen
      header={
        <HeroHeader
          eyebrow={bi(lang, 'वर्षफल', 'Varshphal')}
          title={bi(lang, 'Varshphal', 'वर्षफल')}
          subtitle={last ? `${last.name} · ${bi(lang, 'annual chart', 'वर्ष कुंडली')}` : undefined}
          from={C.dark}
          to={C.main}
          back
        />
      }
    >
      <LanguageSwitch />
      <Card style={styles.stepper}>
        <IconButton
          icon={ChevronLeft}
          accessibilityLabel={bi(lang, 'Previous year', 'पिछला वर्ष')}
          onPress={() => step(-1)}
          color={C.main}
          disabled={!bounds || shown === undefined || shown <= bounds.min}
        />
        <View style={styles.flex}>
          <AppText variant="h3" align="center">
            {shown ?? '—'}
          </AppText>
          <AppText variant="caption" color={colors.textMuted} align="center">
            {bi(lang, 'From the birthday that year to the next', 'उस वर्ष के जन्मदिन से अगले जन्मदिन तक')}
          </AppText>
        </View>
        <IconButton
          icon={ChevronRight}
          accessibilityLabel={bi(lang, 'Next year', 'अगला वर्ष')}
          onPress={() => step(1)}
          color={C.main}
          disabled={!bounds || shown === undefined || shown >= bounds.max}
        />
      </Card>

      <QueryView query={query} skeleton={<SkeletonReport />}>
        {v => (
          <FadeInView style={styles.gap}>
            <View style={styles.row}>
              <StatTile
                label={bi(lang, 'Year lagna', 'वर्ष लग्न')}
                value={vedicName('sign', v.lagnaSign, lang)}
                icon={Sun}
                color={C.main}
              />
              <StatTile
                label={bi(lang, 'Muntha', 'मुंथा')}
                value={vedicName('sign', v.muntha.sign, lang)}
                icon={CalendarDays}
                color={C.main}
              />
            </View>
            <Card style={styles.center}>
              <KundaliChart
                chart={v.chart}
                firstHouseLabel={bi(lang, 'VARSHA', 'वर्ष')}
                marks={chartMarks(v.planets)}
                lang={lang}
              />
              <ChartLegend full lang={lang} />
              <AppText
                variant="caption"
                color={colors.textMuted}
                align="center"
              >
                {bi(lang, 'Chart at the solar return, cast for the birthplace · big numbers are signs (1 = Mesha)', 'सौर प्रत्यावर्तन के समय की कुंडली, जन्मस्थान के लिए · बड़े अंक राशियाँ हैं (1 = मेष)')}
              </AppText>
            </Card>
            <Card>
              <SectionHeader title={bi(lang, 'The year', 'यह वर्ष')} />
              <DetailList rows={varshphalRows(v, lang)} />
            </Card>
            <Card>
              <SectionHeader
                title={bi(lang, 'Panchadhikari', 'पंचाधिकारी')}
                subtitle={bi(lang, 'The five office-bearers; the year lord is chosen from them', 'पाँच पदाधिकारी; वर्ष का स्वामी इन्हीं में से चुना जाता है')}
              />
              <DetailList rows={officerRows(v, lang)} />
            </Card>
            <Card>
              <SectionHeader title={bi(lang, 'Planets at the return', 'वर्ष प्रवेश के ग्रह')} />
              {v.planets.map((p, i) => (
                <View key={p.code}>
                  {i > 0 && <Divider inset={52} />}
                  <PlanetRow planet={p} lang={lang} />
                </View>
              ))}
            </Card>
            {(lang === 'hi' ? v.notesHi : v.notes).map(n => (
              <InfoNote key={n} text={n} />
            ))}
            <InfoNote text={bi(lang, DISCLAIMER, DISCLAIMER_HI)} />
          </FadeInView>
        )}
      </QueryView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.sm },
  center: { alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
