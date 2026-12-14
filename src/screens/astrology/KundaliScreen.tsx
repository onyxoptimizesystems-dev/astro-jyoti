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
  LanguageSwitch,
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
import { useLanguage } from '@/hooks/useLanguage';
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
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { DISCLAIMER, DISCLAIMER_HI } from '@/utils/modules';
import { colors, moduleColors, spacing } from '@/utils/theme';
import { vedicName } from '@/utils/vedicNames';

const C = moduleColors.astrology;
type Tab = KundaliTab;
const TABS: { value: Tab; label: string; labelHi: string }[] = [
  { value: 'chart', label: 'Chart', labelHi: 'कुंडली' },
  { value: 'planets', label: 'Planets', labelHi: 'ग्रह' },
  { value: 'yogas', label: 'Yogas', labelHi: 'योग' },
  { value: 'dasha', label: 'Dasha', labelHi: 'दशा' },
  { value: 'details', label: 'Details', labelHi: 'विवरण' },
  { value: 'predictions', label: 'Insights', labelHi: 'फल' },
];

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
  const [lang, setLang] = useLanguage();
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
            k
              ? bi(
                  lang,
                  `${k.lagnaSign} lagna · ${k.nakshatra} nakshatra`,
                  `${vedicName('sign', k.lagnaSign, lang)} लग्न · ${vedicName(
                    'nakshatra',
                    k.nakshatra,
                    lang,
                  )} नक्षत्र`,
                )
              : undefined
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
                label={bi(lang, 'Lagna', 'लग्न')}
                value={vedicName('sign', data.lagnaSign, lang)}
                icon={Sunrise}
                color={C.main}
              />
              <StatTile
                label={bi(lang, 'Moon sign', 'चन्द्र राशि')}
                value={vedicName('sign', data.moonSign, lang)}
                icon={Moon}
                color={C.main}
              />
              <StatTile
                label={bi(lang, 'Nakshatra', 'नक्षत्र')}
                value={vedicName('nakshatra', data.nakshatra, lang)}
                icon={Star}
                color={C.main}
              />
            </FadeInView>

            <ChipGroup
              options={systemOptions(lang)}
              value={system}
              onChange={setSystem}
              color={C.main}
            />

            {system === 'kp' && (
              <FadeInView style={styles.gap}>
                <ChipGroup
                  options={kpSectionOptions(lang)}
                  value={kpSection}
                  onChange={setKpSection}
                  color={C.main}
                  scroll
                />
                <LanguageSwitch />
                <KpReportView
                  report={kp}
                  sections={[kpSection]}
                  lang={lang}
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
                  options={lkSectionOptions(lang)}
                  value={lkSection}
                  onChange={setLkSection}
                  color={C.main}
                  scroll
                />
                <LanguageSwitch />
                {lkSection === 'varshphal' ? (
                  <LkVarshphalView
                    query={lalKitabVarshphal}
                    lang={lang}
                    tracker={lkTracker}
                    onAge={setLkAge}
                  />
                ) : lkSection === 'mind' ? (
                  <LkMindView query={lalKitabMind} lang={lang} />
                ) : lkSection === 'correction' ? (
                  <LkCorrectionView
                    query={lalKitabCorrection}
                    form={lkCorrectionForm}
                    lang={lang}
                  />
                ) : lkSection === 'makaan' ? (
                  <LkMakaanView
                    query={lalKitabMakaan}
                    form={lkMakaanForm}
                    lang={lang}
                  />
                ) : isLkLifeSection(lkSection) ? (
                  <LkLifeView
                    query={lalKitabLife}
                    section={lkSection}
                    lang={lang}
                  />
                ) : isLkReadingSection(lkSection) ? (
                  <LkReadingView
                    query={lalKitabReading}
                    section={lkSection}
                    lang={lang}
                  />
                ) : isLkRemedySection(lkSection) ? (
                  <LkRemediesView
                    query={lalKitabRemedies}
                    section={lkSection}
                    lang={lang}
                    tracker={lkTracker}
                  />
                ) : (
                  <LalKitabView
                    query={lalKitab}
                    section={lkSection}
                    lang={lang}
                  />
                )}
              </FadeInView>
            )}

            {system === 'vedic' && (
              <>
                <SegmentedControl
                  segments={TABS.map(t => ({
                    value: t.value,
                    label: bi(lang, t.label, t.labelHi),
                  }))}
                  value={tab}
                  onChange={setTab}
                  color={C.main}
                />
                <LanguageSwitch />

                {tab === 'chart' && (
                  <FadeInView style={styles.gap}>
                    <ChipGroup
                      options={chartChoices(data, lang)}
                      value={chartKey}
                      onChange={setChartKey}
                      color={C.main}
                      scroll
                    />
                    {chartKey === TRANSIT_CHOICE ? (
                      <TransitPanel profileId={data.profileId} lang={lang} />
                    ) : (
                      <ChartCard data={data} chartKey={chartKey} lang={lang} />
                    )}
                    {chartKey === 'chalit' && (
                      <Card>
                        <SectionHeader
                          title={bi(lang, 'Bhava madhya and sandhi', 'भाव मध्य और सन्धि')}
                          subtitle={bi(lang, 'Where each house starts, peaks and ends', 'हर भाव कहाँ से शुरू, कहाँ मध्य और कहाँ समाप्त')}
                        />
                        <BhavaTable bhavas={data.bhavas} lang={lang} />
                      </Card>
                    )}
                    <Card>
                      <SectionHeader title={bi(lang, 'More systems', 'अन्य पद्धतियाँ')} />
                      <ListItem
                        title={bi(lang, 'KP chart', 'केपी कुंडली')}
                        subtitle={bi(lang, 'Placidus cusps, star and sub lords, significators', 'प्लेसिडस भाव, नक्षत्र और उप-स्वामी, कारक ग्रह')}
                        icon={Target}
                        iconColor={C.main}
                        iconBackground={C.light}
                        onPress={() => openKp('chart')}
                      />
                      <Divider inset={52} />
                      <ListItem
                        title={bi(lang, 'Varshphal', 'वर्षफल')}
                        subtitle={bi(lang, 'Annual chart from each birthday, Muntha, office-bearers', 'हर जन्मदिन से वर्ष कुंडली, मुंथा, पंचाधिकारी')}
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
                        lang={lang}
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
                          <PlanetRow planet={p} lang={lang} />
                        </View>
                      ))}
                    </Card>
                    <Card>
                      <SectionHeader title={bi(lang, 'Planet friendship', 'ग्रह मैत्री')} />
                      <FriendshipGrid friendship={data.friendship} lang={lang} />
                    </Card>
                    <Card>
                      <SectionHeader
                        title={bi(lang, 'Chara karakas', 'चर कारक')}
                        subtitle={bi(lang, 'Jaimini: ranked by degree within the sign', 'जैमिनी: राशि में अंश के क्रम से')}
                      />
                      <DetailList rows={karakaRows(data.jaimini, lang)} />
                    </Card>
                    <Card>
                      <SectionHeader
                        title={bi(lang, 'Ashtakavarga', 'अष्टकवर्ग')}
                        subtitle={bi(lang, 'Bindus each graha gives every sign', 'हर ग्रह द्वारा हर राशि को दिए बिंदु')}
                      />
                      <AshtakavargaTable
                        ashtakavarga={data.ashtakavarga}
                        lang={lang}
                      />
                    </Card>
                    <Card>
                      <SectionHeader
                        title={bi(lang, 'Shad Bala', 'षड्बल')}
                        subtitle={bi(lang, 'Six-fold strength against each graha’s required rupas', 'छह प्रकार का बल, हर ग्रह के आवश्यक रूपों की तुलना में')}
                      />
                      <ShadbalaList shadbala={data.shadbala} lang={lang} />
                    </Card>
                    {(lang === 'hi'
                      ? data.shadbala.notesHi
                      : data.shadbala.notes
                    ).map(n => (
                      <InfoNote key={n} text={n} />
                    ))}
                  </FadeInView>
                )}

                {tab === 'yogas' && (
                  <FadeInView>
                    <KundaliYogasPanel
                      kundali={data}
                      lang={lang}
                    />
                  </FadeInView>
                )}

                {tab === 'details' && (
                  <FadeInView style={styles.gap}>
                    <Card>
                      <SectionHeader
                        title={bi(lang, 'Panchang at birth', 'जन्म का पंचांग')}
                        subtitle={bi(lang, 'The Hindu day starts at sunrise', 'हिन्दू दिन सूर्योदय से शुरू होता है')}
                      />
                      <DetailList rows={panchangRows(data.panchang, lang)} />
                    </Card>
                    <Card>
                      <SectionHeader
                        title={bi(lang, 'Avakhada chakra', 'अवकहड़ा चक्र')}
                        subtitle={bi(lang, 'From the Moon’s sign and nakshatra', 'चन्द्र की राशि और नक्षत्र से')}
                      />
                      <DetailList rows={avakhadaRows(data.avakhada, lang)} />
                    </Card>
                    <Card>
                      <SectionHeader
                        title={bi(lang, 'Ghatak chakra', 'घातक चक्र')}
                        subtitle={bi(lang, 'Times to avoid for important beginnings; traditions differ on some columns', 'महत्वपूर्ण शुरुआत के लिए टालने योग्य समय; कुछ स्तम्भों पर परम्पराओं में भेद है')}
                      />
                      <DetailList rows={ghatakRows(data.ghatak, lang)} />
                    </Card>
                  </FadeInView>
                )}

                {tab === 'dasha' && (
                  <FadeInView>
                    <KundaliDashaPanel
                      kundali={data}
                      lang={lang}
                    />
                  </FadeInView>
                )}

                {tab === 'predictions' && (
                  <View style={styles.gap}>
                    <FadeInView>
                      <Card>
                        <ReportActions
                        lang={lang}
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
                          title={bi(lang, 'No readings yet', 'अभी कोई फल नहीं')}
                          message={bi(lang, 'Career, marriage, health and finance readings from your chart will appear here.', 'आपकी कुंडली से करियर, विवाह, स्वास्थ्य और धन के फल यहाँ दिखेंगे।')}
                          color={C.main}
                        />
                      </Card>
                    ) : (
                      <FadeInView index={1}>
                        <KundaliReadingsPanel
                          kundali={data}
                          lang={lang}
                          color={C.main}
                        />
                      </FadeInView>
                    )}
                  </View>
                )}
              </>
            )}

            <InfoNote text={bi(lang, DISCLAIMER, DISCLAIMER_HI)} />
          </>
        )}
      </QueryView>
      {k && (
        <KundaliDrawer
          visible={menuOpen}
          onClose={() => setMenuOpen(false)}
          name={k.name}
          birth={actions.profile && birthLine(actions.profile.birthDateTime, lang)}
          place={actions.profile && placeLine(actions.profile)}
          lang={lang}
          onLangChange={setLang}
          activeId={activeMenuId({ system, tab, chartKey, kpSection, lkSection })}
          onSelect={runMenu}
        />
      )}
    </Screen>
  );
}

/** AI chat and PDF report links, shown on the Chart and Insights tabs. */
function ReportActions({
  lang,
  onChat,
  onPdf,
  pdfLoading,
}: {
  lang: KundaliLang;
  onChat: () => void;
  onPdf: () => void;
  pdfLoading: boolean;
}) {
  return (
    <>
      <ListItem
        title={bi(lang, 'Ask about your chart', 'अपनी कुंडली के बारे में पूछें')}
        subtitle={bi(lang, 'AI guide that answers from your planets and dashas', 'AI मार्गदर्शक, जो आपके ग्रहों और दशाओं से उत्तर देता है')}
        icon={MessageCircle}
        iconColor={C.main}
        iconBackground={C.light}
        onPress={onChat}
      />
      <Divider inset={52} />
      <ListItem
        title={
          pdfLoading
            ? bi(lang, 'Preparing PDF…', 'PDF बन रही है…')
            : bi(lang, 'Kundali PDF report', 'कुंडली PDF रिपोर्ट')
        }
        subtitle={bi(lang, 'Charts, planets, dasha, yogas, doshas and readings — open or share', 'कुंडलियाँ, ग्रह, दशा, योग, दोष और फल — खोलें या साझा करें')}
        icon={FileText}
        iconColor={C.main}
        iconBackground={C.light}
        onPress={pdfLoading ? undefined : onPdf}
      />
    </>
  );
}

/** The selected birth or divisional chart with its caption. */
function ChartCard({
  data,
  chartKey,
  lang,
}: {
  data: Kundali;
  chartKey: string;
  lang: KundaliLang;
}) {
  const pick = chartFor(data, chartKey, lang);
  if (!pick) return null;
  return (
    <Card style={styles.center}>
      <KundaliChart
        chart={pick.chart}
        firstHouseLabel={pick.firstHouseLabel}
        marks={pick.marks}
        lang={lang}
      />
      <ChartLegend full={!!pick.marks} lang={lang} />
      <AppText variant="caption" color={colors.textMuted} align="center">
        {pick.caption} ·{' '}
        {bi(
          lang,
          `${pick.chart.ascSignName} in house 1 · North Indian style · big numbers are signs (1 = Mesha)`,
          `भाव 1 में ${vedicName(
            'sign',
            pick.chart.ascSignName,
            lang,
          )} · उत्तर भारतीय शैली · बड़े अंक राशियाँ हैं (1 = मेष)`,
        )}
      </AppText>
      <AppText variant="caption" color={colors.textMuted} align="center">
        {bi(lang, 'Lahiri ayanamsa', 'लाहिड़ी अयनांश')}{' '}
        {formatDegrees(data.ayanamsa)}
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
