import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Clock, MessageCircleQuestion } from 'lucide-react-native';
import {
  AppText,
  Card,
  Divider,
  InfoNote,
  ListItem,
  QueryView,
  SectionHeader,
  SkeletonReport,
} from '@/components/common';
import type { KpReport } from '@/hooks/useKpReport';
import type { KpChart } from '@/services/api/modules/astrology';
import { formatDegrees } from '@/utils/astrology';
import { fruitfulSignificators } from '@/utils/kpRuling';
import type { KpSection } from '@/utils/kpSections';
import { kpMatterOptions } from '@/utils/kpTimeline';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import {
  fourFoldRows,
  KP_LORD_HEADERS,
  kpCuspRows,
  kpPlanetRows,
  NONE_IN_STAR_MARK,
  planetSignificatorRows,
  significatorRows,
} from '@/utils/kundaliSystems';
import { colors, moduleColors, spacing } from '@/utils/theme';
import { ChartLegend } from './ChartLegend';
import { DataTable } from './DataTable';
import { KpPromisesPanel } from './KpPromisesPanel';
import { KpRulingPanel } from './KpRulingPanel';
import { KpTimelinePanel, KpTimelineView } from './KpTimelinePanel';
import { KundaliChart } from './KundaliChart';

const C = moduleColors.astrology;
/** House / graha, position, then the four lords. */
const LORD_FLEX = [0.7, 1.6, 0.8, 0.8, 0.8, 0.8];
const LEVEL_FLEX = [0.7, 1, 1, 1, 1];
/** Graha column needs room for the GRAHA header. */
const GRAHA_LEVEL_FLEX = [1, 0.8, 0.8, 1.2, 1.2];

interface KpReportViewProps {
  report: KpReport;
  sections: KpSection[];
  lang: KundaliLang;
  onRectify: () => void;
  onHorary: () => void;
}

/**
 * The KP sub-module: chart, significators, promises, timing and Ruling Planets, plus links
 * to birth-time rectification and horary. Used by the Kundali KP tab and the KP chart screen.
 */
export function KpReportView({
  report,
  sections,
  lang,
  onRectify,
  onHorary,
}: KpReportViewProps) {
  const has = (s: KpSection) => sections.includes(s);
  const { chart, promises, timeline, ruling } = report;
  return (
    <View style={styles.gap}>
      {(has('chart') || has('significators')) && (
        <QueryView query={chart} skeleton={<SkeletonReport />}>
          {kp => (
            <View style={styles.gap}>
              {has('chart') && <ChartPart kp={kp} lang={lang} />}
              {has('significators') && (
                <SignificatorsPart kp={kp} lang={lang} />
              )}
              {kp.notes.map(n => (
                <InfoNote key={n.text} text={bi(lang, n.text, n.textHi)} />
              ))}
            </View>
          )}
        </QueryView>
      )}

      {(has('promises') || has('timeline')) && (
        <QueryView query={promises} skeleton={<SkeletonReport />}>
          {p => (
            <View style={styles.gap}>
              {has('promises') && <KpPromisesPanel data={p} lang={lang} />}
              {has('timeline') && (
                <KpTimelinePanel
                  matters={kpMatterOptions(p.promises, lang)}
                  matter={report.matter}
                  onMatterChange={report.setMatter}
                  lang={lang}
                >
                  <QueryView query={timeline} skeleton={<SkeletonReport />}>
                    {t => <KpTimelineView data={t} lang={lang} />}
                  </QueryView>
                </KpTimelinePanel>
              )}
            </View>
          )}
        </QueryView>
      )}

      {has('ruling') && (
        <QueryView query={ruling.query} skeleton={<SkeletonReport />}>
          {rp => (
            <KpRulingPanel
              data={rp}
              lang={lang}
              usedDevice={ruling.usedDevice}
              matterTitle={
                timeline.data
                  ? bi(lang, timeline.data.title, timeline.data.titleHi)
                  : null
              }
              fruitful={
                timeline.data
                  ? fruitfulSignificators(timeline.data.significators, rp.set)
                  : null
              }
              onRefresh={ruling.query.refetch}
              refreshing={ruling.query.isFetching}
            />
          )}
        </QueryView>
      )}

      <Card>
        <ListItem
          title={bi(lang, 'Check my birth time', 'मेरा जन्म समय जाँचें')}
          subtitle={bi(
            lang,
            'Does the saved time fit the Ruling Planets? Times that fit better',
            'क्या सहेजा गया समय शासक ग्रहों से मेल खाता है? बेहतर मेल वाले समय',
          )}
          icon={Clock}
          iconColor={C.main}
          iconBackground={C.light}
          onPress={onRectify}
        />
        <Divider inset={52} />
        <ListItem
          title={bi(lang, 'Ask a question', 'प्रश्न पूछें')}
          subtitle={bi(
            lang,
            'KP horary: one question, a number 1–249, answered for this moment',
            'केपी प्रश्न: एक प्रश्न, संख्या 1–249, इस क्षण के अनुसार उत्तर',
          )}
          icon={MessageCircleQuestion}
          iconColor={C.main}
          iconBackground={C.light}
          onPress={onHorary}
        />
      </Card>
    </View>
  );
}

/** Placidus chart, then the cusp and planet lord tables. */
function ChartPart({ kp, lang }: { kp: KpChart; lang: KundaliLang }) {
  return (
    <>
      <Card style={styles.center}>
        <KundaliChart chart={kp.chart} firstHouseLabel="CUSP 1" />
        <ChartLegend />
        <AppText variant="caption" color={colors.textMuted} align="center">
          {bi(
            lang,
            `Placidus houses · each number is the sign on that cusp · Krishnamurti ayanamsa ${formatDegrees(
              kp.ayanamsa,
            )}`,
            `प्लेसिडस भाव · हर अंक उस भाव-संधि की राशि है · कृष्णमूर्ति अयनांश ${formatDegrees(
              kp.ayanamsa,
            )}`,
          )}
        </AppText>
      </Card>
      <Card>
        <SectionHeader
          title={bi(lang, 'Cusps', 'भाव-संधि')}
          subtitle={bi(
            lang,
            'Sign, star, sub and sub-sub lord of each house cusp',
            'हर भाव-संधि के राशि, नक्षत्र, उप और उप-उप स्वामी',
          )}
        />
        <DataTable
          headers={['#', 'Cusp', ...KP_LORD_HEADERS]}
          rows={kpCuspRows(kp.cusps)}
          flex={LORD_FLEX}
        />
      </Card>
      <Card>
        <SectionHeader
          title={bi(lang, 'Planets', 'ग्रह')}
          subtitle={bi(
            lang,
            'Sign, star, sub and sub-sub lord of each graha',
            'हर ग्रह के राशि, नक्षत्र, उप और उप-उप स्वामी',
          )}
        />
        <DataTable
          headers={['Graha', 'Position', ...KP_LORD_HEADERS]}
          rows={kpPlanetRows(kp.planets)}
          flex={LORD_FLEX}
        />
      </Card>
    </>
  );
}

/** House-wise and planet-wise significators, then each graha's four-step chain. */
function SignificatorsPart({ kp, lang }: { kp: KpChart; lang: KundaliLang }) {
  return (
    <>
      <Card>
        <SectionHeader
          title={bi(lang, 'House significators', 'भाव कारक')}
          subtitle={bi(
            lang,
            'A: in the star of an occupant · B: occupant · C: in the star of the owner · D: owner',
            'A: भाव में बैठे ग्रह के नक्षत्र में · B: भाव में बैठा · C: भावेश के नक्षत्र में · D: भावेश',
          )}
        />
        <DataTable
          headers={['#', 'A', 'B', 'C', 'D']}
          rows={significatorRows(kp.houseSignificators)}
          flex={LEVEL_FLEX}
        />
      </Card>
      <Card>
        <SectionHeader
          title={bi(lang, 'Planet significators', 'ग्रह कारक')}
          subtitle={bi(
            lang,
            `Houses each graha signifies at levels A–D · ${NONE_IN_STAR_MARK} no planet in its stars, so it gives its own houses strongly`,
            `हर ग्रह किन भावों का कारक है (स्तर A–D) · ${NONE_IN_STAR_MARK} इसके नक्षत्रों में कोई ग्रह नहीं, इसलिए अपने भावों का फल प्रबलता से देता है`,
          )}
        />
        <DataTable
          headers={['Graha', 'A', 'B', 'C', 'D']}
          rows={planetSignificatorRows(kp.planetSignificators)}
          flex={GRAHA_LEVEL_FLEX}
        />
      </Card>
      <Card>
        <SectionHeader
          title={bi(lang, 'Four-step reading', 'चार-स्तरीय विश्लेषण')}
          subtitle={bi(
            lang,
            'Houses of the graha itself, then of its star lord, sub lord and sub-sub lord',
            'ग्रह के स्वयं के भाव, फिर उसके नक्षत्र-स्वामी, उप-स्वामी और उप-उप स्वामी के भाव',
          )}
        />
        <DataTable
          headers={['Graha', 'Itself', 'Star', 'Sub', 'S-sub']}
          rows={fourFoldRows(kp.fourFold)}
          flex={[1, 1, 1.1, 1.1, 1.1]}
        />
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
  center: { alignItems: 'center', gap: spacing.md },
});
