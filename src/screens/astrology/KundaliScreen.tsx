import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  CalendarDays,
  FileText,
  Menu,
  MessageCircle,
  Moon,
  Sparkles,
  Star,
  Sunrise,
  Target,
} from 'lucide-react-native';
import {
  AppText,
  Card,
  ChipGroup,
  Divider,
  EmptyState,
  FadeInView,
  HeroHeader,
  IconButton,
  InfoNote,
  ListItem,
  QueryView,
  Screen,
  SectionHeader,
  SegmentedControl,
  SkeletonReport,
  StatTile,
} from '@/components/common';
import {
  AshtakavargaTable,
  BhavaTable,
  ChartLegend,
  KundaliDashaPanel,
  KundaliReadingsPanel,
  DetailList,
  FriendshipGrid,
  KundaliChart,
  KundaliDrawer,
  KpReportView,
  LalKitabView,
  LkReadingView,
  LkRemediesView,
  LkVarshphalView,
  LkLifeView,
  LkCorrectionView,
  LkMakaanView,
  LkMindView,
  KundaliYogasPanel,
  PlanetRow,
  ProfileActions,
  ShadbalaList,
  TransitPanel,
} from '@/components/astrology';
import { useKpReport } from '@/hooks/useKpReport';
import { useLalKitab } from '@/hooks/useLalKitab';
import { useLalKitabPredictions } from '@/hooks/useLalKitabPredictions';
import { useLalKitabRemedies } from '@/hooks/useLalKitabRemedies';
import { useLalKitabVarshphal } from '@/hooks/useLalKitabVarshphal';
import { useLalKitabLife } from '@/hooks/useLalKitabLife';
import { useLalKitabCorrection } from '@/hooks/useLalKitabCorrection';
import { useLalKitabMakaan } from '@/hooks/useLalKitabMakaan';
import { useLalKitabMind } from '@/hooks/useLalKitabMind';
import { useLkCorrectionAnswers } from '@/hooks/useLkCorrectionAnswers';
import { useLkMakaanAnswers } from '@/hooks/useLkMakaanAnswers';
import { useLkRemedyTracker } from '@/hooks/useLkRemedyTracker';
import { useOpenKundaliPdf } from '@/hooks/useOpenKundaliPdf';
import { useProfileActions } from '@/hooks/useProfileActions';
import { ROUTES } from '@/navigation/routes';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setLanguage } from '@/redux/slices/appSlice';
import type { MainScreenProps } from '@/navigation/types';
import { Kundali, useGetKundaliQuery } from '@/services/api/modules/astrology';
import {
  avakhadaRows,
  formatDegrees,
  ghatakRows,
  panchangRows,
} from '@/utils/astrology';
import {
  chartChoices,
  chartFor,
  karakaRows,
  TRANSIT_CHOICE,
} from '@/utils/kundaliCharts';
import {
  activeMenuId,
  birthLine,
  KundaliMenuItem,
  KundaliSystem,
  KundaliTab,
  placeLine,
  systemOptions,
} from '@/utils/kundaliMenu';
import { KpSection, kpSectionOptions } from '@/utils/kpSections';
import {
  isLkLifeSection,
  isLkReadingSection,
  isLkRemedySection,
  LkSection,
  lkSectionOptions,
} from '@/utils/lalKitab';
import { KUNDALI_LANGS } from '@/utils/kundaliYogas';
import { DISCLAIMER } from '@/utils/modules';
import { colors, moduleColors, spacing } from '@/utils/theme';

const C = moduleColors.astrology;
type Tab = KundaliTab;
const TABS = [
  { value: 'chart', label: 'Chart' },
  { value: 'planets', label: 'Planets' },
  { value: 'yogas', label: 'Yogas' },
  { value: 'dasha', label: 'Dasha' },
  { value: 'details', label: 'Details' },
  { value: 'predictions', label: 'Insights' },
] as const;

export function KundaliScreen({
  route,
  navigation,
}: MainScreenProps<typeof ROUTES.KUNDALI>) {
  const query = useGetKundaliQuery(route.params.profileId);
  const [tab, setTab] = useState<Tab>('chart');
  const [chartKey, setChartKey] = useState('lagna');
  const k = query.data;
  const pdf = useOpenKundaliPdf(route.params.profileId);
  const actions = useProfileActions(route.params.profileId, () =>
    navigation.goBack(),
  );
  const language = useAppSelector(s => s.app.language);
  const dispatch = useAppDispatch();
  const [menuOpen, setMenuOpen] = useState(false);
  const [system, setSystem] = useState<KundaliSystem>('vedic');
  const [kpSection, setKpSection] = useState<KpSection>('chart');
  const kp = useKpReport(
    route.params.profileId,
    system === 'kp' ? [kpSection] : [],
  );
  const openKp = (section: KpSection) => {
    setSystem('kp');
    setKpSection(section);
  };
  const [lkSection, setLkSection] = useState<LkSection>('chart');
  const lalKitab = useLalKitab(
    route.params.profileId,
    system === 'lalKitab',
  );
  const lalKitabReading = useLalKitabPredictions(
    route.params.profileId,
    system === 'lalKitab' && isLkReadingSection(lkSection),
  );
  const lalKitabRemedies = useLalKitabRemedies(
    route.params.profileId,
    system === 'lalKitab' && isLkRemedySection(lkSection),
  );
  const [lkAge, setLkAge] = useState<number | undefined>();
  const lalKitabVarshphal = useLalKitabVarshphal(
    route.params.profileId,
    lkAge,
    system === 'lalKitab' && lkSection === 'varshphal',
  );
  const lalKitabLife = useLalKitabLife(
    route.params.profileId,
    system === 'lalKitab' && isLkLifeSection(lkSection),
  );
  const lkMakaanForm = useLkMakaanAnswers();
  const lalKitabMakaan = useLalKitabMakaan(
    route.params.profileId,
    lkMakaanForm.answers,
    system === 'lalKitab' && lkSection === 'makaan',
  );
  const lkCorrectionForm = useLkCorrectionAnswers();
  const lalKitabCorrection = useLalKitabCorrection(
    route.params.profileId,
    lkCorrectionForm.answers,
    system === 'lalKitab' && lkSection === 'correction',
  );
  const lalKitabMind = useLalKitabMind(
    route.params.profileId,
    system === 'lalKitab' && lkSection === 'mind',
  );
  const lkTracker = useLkRemedyTracker(route.params.profileId);
  const openLalKitab = (section: LkSection) => {
    setSystem('lalKitab');
    setLkSection(section);
  };
  const openChat = () =>
    navigation.navigate(ROUTES.ASTRO_CHAT, {
      profileId: route.params.profileId,
      name: k?.name ?? 'Kundali',
    });
  const profileId = route.params.profileId;
  const runMenu = ({ action }: KundaliMenuItem) => {
    switch (action.kind) {
      case 'tab':
        setSystem('vedic');
        setTab(action.tab);
        if (action.chartKey) setChartKey(action.chartKey);
        return;
      case 'kp':
        return openKp(action.section);
      case 'lalKitab':
        return openLalKitab(action.section);
      case 'kpRectify':
        return navigation.navigate(ROUTES.KP_RECTIFY, { profileId });
      case 'kpHorary':
        return navigation.navigate(ROUTES.KP_HORARY);
      case 'varshphal':
        return navigation.navigate(ROUTES.VARSHPHAL, { profileId });
      case 'milan':
        return navigation.navigate(ROUTES.KUNDLI_MILAN);
      case 'chat':
        return openChat();
      case 'pdf':
        return pdf.open();
    }
  };

  return (
    <Screen
      header={
        <HeroHeader
          eyebrow="जन्म कुंडली"
          title={k?.name ?? 'Kundali'}
          subtitle={
            k ? `${k.lagnaSign} lagna · ${k.nakshatra} nakshatra` : undefined
          }
          from={C.dark}
          to={C.main}
          right={
            <View style={styles.row}>
              {actions.profile && (
                <ProfileActions
                  isSelf={actions.isSelf}
                  onSelf={actions.markSelf}
                  onEdit={() =>
                    navigation.navigate(ROUTES.KUNDALI_FORM, {
                      profileId: route.params.profileId,
                    })
                  }
                  onDelete={actions.confirmDelete}
                />
              )}
              {k && (
                <IconButton
                  icon={Menu}
                  accessibilityLabel="Open menu"
                  onPress={() => setMenuOpen(true)}
                  color={colors.textOnDark}
                  background="rgba(255,255,255,0.14)"
                  size={36}
                />
              )}
            </View>
          }
        />
      }
    >
      <QueryView query={query} skeleton={<SkeletonReport />}>
        {data => (
          <>
            <FadeInView style={styles.row}>
              <StatTile
                label="Lagna"
                value={data.lagnaSign}
                icon={Sunrise}
                color={C.main}
              />
              <StatTile
                label="Moon sign"
                value={data.moonSign}
                icon={Moon}
                color={C.main}
              />
              <StatTile
                label="Nakshatra"
                value={data.nakshatra}
                icon={Star}
                color={C.main}
              />
            </FadeInView>

            <ChipGroup
              options={systemOptions(language)}
              value={system}
              onChange={setSystem}
              color={C.main}
            />

            {system === 'kp' && (
              <FadeInView style={styles.gap}>
                <ChipGroup
                  options={kpSectionOptions(language)}
                  value={kpSection}
                  onChange={setKpSection}
                  color={C.main}
                  scroll
                />
                <SegmentedControl
                  segments={KUNDALI_LANGS}
                  value={language}
                  onChange={l => dispatch(setLanguage(l))}
                  color={C.main}
                />
                <KpReportView
                  report={kp}
                  sections={[kpSection]}
                  lang={language}
                  onRectify={() =>
                    navigation.navigate(ROUTES.KP_RECTIFY, { profileId })
                  }
                  onHorary={() => navigation.navigate(ROUTES.KP_HORARY)}
                />
              </FadeInView>
            )}

            {system === 'lalKitab' && (
              <FadeInView style={styles.gap}>
                <ChipGroup
                  options={lkSectionOptions(language)}
                  value={lkSection}
                  onChange={setLkSection}
                  color={C.main}
                  scroll
                />
                <SegmentedControl
                  segments={KUNDALI_LANGS}
                  value={language}
                  onChange={l => dispatch(setLanguage(l))}
                  color={C.main}
                />
                {lkSection === 'varshphal' ? (
                  <LkVarshphalView
                    query={lalKitabVarshphal}
                    lang={language}
                    tracker={lkTracker}
                    onAge={setLkAge}
                  />
                ) : lkSection === 'mind' ? (
                  <LkMindView query={lalKitabMind} lang={language} />
                ) : lkSection === 'correction' ? (
                  <LkCorrectionView
                    query={lalKitabCorrection}
                    form={lkCorrectionForm}
                    lang={language}
                  />
                ) : lkSection === 'makaan' ? (
                  <LkMakaanView
                    query={lalKitabMakaan}
                    form={lkMakaanForm}
                    lang={language}
                  />
                ) : isLkLifeSection(lkSection) ? (
                  <LkLifeView
                    query={lalKitabLife}
                    section={lkSection}
                    lang={language}
                  />
                ) : isLkReadingSection(lkSection) ? (
                  <LkReadingView
                    query={lalKitabReading}
                    section={lkSection}
                    lang={language}
                  />
                ) : isLkRemedySection(lkSection) ? (
                  <LkRemediesView
                    query={lalKitabRemedies}
                    section={lkSection}
                    lang={language}
                    tracker={lkTracker}
                  />
                ) : (
                  <LalKitabView
                    query={lalKitab}
                    section={lkSection}
                    lang={language}
                  />
                )}
              </FadeInView>
            )}

            {system === 'vedic' && (
              <>
                <SegmentedControl
                  segments={TABS}
                  value={tab}
                  onChange={setTab}
                  color={C.main}
                />

                {tab === 'chart' && (
                  <FadeInView style={styles.gap}>
                    <ChipGroup
                      options={chartChoices(data)}
                      value={chartKey}
                      onChange={setChartKey}
                      color={C.main}
                      scroll
                    />
                    {chartKey === TRANSIT_CHOICE ? (
                      <TransitPanel profileId={data.profileId} />
                    ) : (
                      <ChartCard data={data} chartKey={chartKey} />
                    )}
                    {chartKey === 'chalit' && (
                      <Card>
                        <SectionHeader
                          title="Bhava madhya and sandhi"
                          subtitle="Where each house starts, peaks and ends"
                        />
                        <BhavaTable bhavas={data.bhavas} />
                      </Card>
                    )}
                    <Card>
                      <SectionHeader title="More systems" />
                      <ListItem
                        title="KP chart"
                        subtitle="Placidus cusps, star and sub lords, significators"
                        icon={Target}
                        iconColor={C.main}
                        iconBackground={C.light}
                        onPress={() => openKp('chart')}
                      />
                      <Divider inset={52} />
                      <ListItem
                        title="Varshphal"
                        subtitle="Annual chart from each birthday, Muntha, office-bearers"
                        icon={CalendarDays}
                        iconColor={C.main}
                        iconBackground={C.light}
                        onPress={() =>
                          navigation.navigate(ROUTES.VARSHPHAL, {
                            profileId: data.profileId,
                          })
                        }
                      />
                      <Divider inset={52} />
                      <ReportActions
                        onChat={openChat}
                        onPdf={pdf.open}
                        pdfLoading={pdf.isLoading}
                      />
                    </Card>
                  </FadeInView>
                )}

                {tab === 'planets' && (
                  <FadeInView style={styles.gap}>
                    <Card>
                      {data.planets.map((p, i) => (
                        <View key={p.code}>
                          {i > 0 && <Divider inset={52} />}
                          <PlanetRow planet={p} />
                        </View>
                      ))}
                    </Card>
                    <Card>
                      <SectionHeader title="Planet friendship" />
                      <FriendshipGrid friendship={data.friendship} />
                    </Card>
                    <Card>
                      <SectionHeader
                        title="Chara karakas"
                        subtitle="Jaimini: ranked by degree within the sign"
                      />
                      <DetailList rows={karakaRows(data.jaimini)} />
                    </Card>
                    <Card>
                      <SectionHeader
                        title="Ashtakavarga"
                        subtitle="Bindus each graha gives every sign"
                      />
                      <AshtakavargaTable ashtakavarga={data.ashtakavarga} />
                    </Card>
                    <Card>
                      <SectionHeader
                        title="Shad Bala"
                        subtitle="Six-fold strength against each graha's required rupas"
                      />
                      <ShadbalaList shadbala={data.shadbala} />
                    </Card>
                    {data.shadbala.notes.map(n => (
                      <InfoNote key={n} text={n} />
                    ))}
                  </FadeInView>
                )}

                {tab === 'yogas' && (
                  <FadeInView>
                    <KundaliYogasPanel
                      kundali={data}
                      initialLang={language}
                      color={C.main}
                    />
                  </FadeInView>
                )}

                {tab === 'details' && (
                  <FadeInView style={styles.gap}>
                    <Card>
                      <SectionHeader
                        title="Panchang at birth"
                        subtitle="The Hindu day starts at sunrise"
                      />
                      <DetailList rows={panchangRows(data.panchang)} />
                    </Card>
                    <Card>
                      <SectionHeader
                        title="Avakhada chakra"
                        subtitle="From the Moon's sign and nakshatra"
                      />
                      <DetailList rows={avakhadaRows(data.avakhada)} />
                    </Card>
                    <Card>
                      <SectionHeader
                        title="Ghatak chakra"
                        subtitle="Times to avoid for important beginnings; traditions differ on some columns"
                      />
                      <DetailList rows={ghatakRows(data.ghatak)} />
                    </Card>
                  </FadeInView>
                )}

                {tab === 'dasha' && (
                  <FadeInView>
                    <KundaliDashaPanel
                      kundali={data}
                      initialLang={language}
                      color={C.main}
                    />
                  </FadeInView>
                )}

                {tab === 'predictions' && (
                  <View style={styles.gap}>
                    <FadeInView>
                      <Card>
                        <ReportActions
                          onChat={openChat}
                          onPdf={pdf.open}
                          pdfLoading={pdf.isLoading}
                        />
                      </Card>
                    </FadeInView>
                    {data.predictions.length === 0 ? (
                      <Card>
                        <EmptyState
                          icon={Sparkles}
                          title="No readings yet"
                          message="Career, marriage, health and finance readings from your chart will appear here."
                          color={C.main}
                        />
                      </Card>
                    ) : (
                      <FadeInView index={1}>
                        <KundaliReadingsPanel
                          kundali={data}
                          initialLang={language}
                          color={C.main}
                        />
                      </FadeInView>
                    )}
                  </View>
                )}
              </>
            )}

            <InfoNote text={DISCLAIMER} />
          </>
        )}
      </QueryView>
      {k && (
        <KundaliDrawer
          visible={menuOpen}
          onClose={() => setMenuOpen(false)}
          name={k.name}
          birth={actions.profile && birthLine(actions.profile.birthDateTime)}
          place={actions.profile && placeLine(actions.profile)}
          lang={language}
          onLangChange={l => dispatch(setLanguage(l))}
          activeId={activeMenuId({ system, tab, chartKey, kpSection, lkSection })}
          onSelect={runMenu}
        />
      )}
    </Screen>
  );
}

/** AI chat and PDF report links, shown on the Chart and Insights tabs. */
function ReportActions({
  onChat,
  onPdf,
  pdfLoading,
}: {
  onChat: () => void;
  onPdf: () => void;
  pdfLoading: boolean;
}) {
  return (
    <>
      <ListItem
        title="Ask about your chart"
        subtitle="AI guide that answers from your planets and dashas"
        icon={MessageCircle}
        iconColor={C.main}
        iconBackground={C.light}
        onPress={onChat}
      />
      <Divider inset={52} />
      <ListItem
        title={pdfLoading ? 'Preparing PDF…' : 'Kundali PDF report'}
        subtitle="Charts, planets, dasha, yogas, doshas and readings — open or share"
        icon={FileText}
        iconColor={C.main}
        iconBackground={C.light}
        onPress={pdfLoading ? undefined : onPdf}
      />
    </>
  );
}

/** The selected birth or divisional chart with its caption. */
function ChartCard({ data, chartKey }: { data: Kundali; chartKey: string }) {
  const pick = chartFor(data, chartKey);
  if (!pick) return null;
  return (
    <Card style={styles.center}>
      <KundaliChart
        chart={pick.chart}
        firstHouseLabel={pick.firstHouseLabel}
        marks={pick.marks}
      />
      <ChartLegend full={!!pick.marks} />
      <AppText variant="caption" color={colors.textMuted} align="center">
        {pick.caption} · {pick.chart.ascSignName} in house 1 · North Indian
        style · big numbers are signs (1 = Mesha)
      </AppText>
      <AppText variant="caption" color={colors.textMuted} align="center">
        Lahiri ayanamsa {formatDegrees(data.ayanamsa)}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  gap: { gap: spacing.md },
  center: { alignItems: 'center', gap: spacing.md },
  dosha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  flex: { flex: 1 },
});
