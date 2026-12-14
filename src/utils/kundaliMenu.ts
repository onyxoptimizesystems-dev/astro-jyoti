import { formatCalendarDate } from './format';
import { TRANSIT_CHOICE } from './kundaliCharts';
import type { Language } from '@/redux/slices/appSlice';
import type { KpSection } from './kpSections';
import type { LkSection } from './lalKitab';

/** Janam Kundali's sub-modules; they are never mixed on one view. */
export type KundaliSystem = 'vedic' | 'kp' | 'lalKitab';

export const systemOptions = (lang: Language) => [
  { value: 'vedic' as const, label: lang === 'hi' ? 'वैदिक' : 'Vedic' },
  { value: 'kp' as const, label: lang === 'hi' ? 'केपी' : 'KP' },
  { value: 'lalKitab' as const, label: lang === 'hi' ? 'लाल किताब' : 'Lal Kitab' },
];

/** A Kundali screen tab the drawer can open. */
export type KundaliTab =
  | 'chart'
  | 'planets'
  | 'yogas'
  | 'dasha'
  | 'details'
  | 'predictions';

/** What a drawer item does: switch tab (and chart), open a screen, or run an action. */
export type KundaliMenuAction =
  | { kind: 'tab'; tab: KundaliTab; chartKey?: string }
  | { kind: 'kp'; section: KpSection }
  | { kind: 'lalKitab'; section: LkSection }
  | { kind: 'kpHorary' | 'kpRectify' | 'varshphal' | 'milan' }
  | { kind: 'chat' | 'pdf' };

export interface KundaliMenuItem {
  id: string;
  label: string;
  labelHi: string;
  action: KundaliMenuAction;
}

export interface KundaliMenuSection {
  title: string;
  titleHi: string;
  items: KundaliMenuItem[];
}

/** Everything the Kundali screen offers, grouped for the side drawer. */
export const KUNDALI_MENU: KundaliMenuSection[] = [
  {
    title: 'This kundali',
    titleHi: 'यह कुंडली',
    items: [
      {
        id: 'chart',
        label: 'Birth chart',
        labelHi: 'पारम्परिक कुंडली',
        action: { kind: 'tab', tab: 'chart', chartKey: 'lagna' },
      },
      {
        id: 'moon',
        label: 'Chandra kundali',
        labelHi: 'चन्द्र कुंडली',
        action: { kind: 'tab', tab: 'chart', chartKey: 'moon' },
      },
      {
        id: 'vargas',
        label: 'Divisional charts',
        labelHi: 'षोडशवर्ग',
        action: { kind: 'tab', tab: 'chart', chartKey: 'D9' },
      },
      {
        id: 'transit',
        label: 'Transits (Gochar)',
        labelHi: 'गोचर',
        action: { kind: 'tab', tab: 'chart', chartKey: TRANSIT_CHOICE },
      },
      {
        id: 'planets',
        label: 'Planets and strength',
        labelHi: 'ग्रह और बल',
        action: { kind: 'tab', tab: 'planets' },
      },
      {
        id: 'dasha',
        label: 'Dasha',
        labelHi: 'दशा',
        action: { kind: 'tab', tab: 'dasha' },
      },
      {
        id: 'yogas',
        label: 'Yogas and doshas',
        labelHi: 'योग और दोष',
        action: { kind: 'tab', tab: 'yogas' },
      },
      {
        id: 'predictions',
        label: 'Predictions',
        labelHi: 'फलादेश',
        action: { kind: 'tab', tab: 'predictions' },
      },
      {
        id: 'details',
        label: 'Panchang and avakhada',
        labelHi: 'पंचांग और अवकहड़ा',
        action: { kind: 'tab', tab: 'details' },
      },
    ],
  },
  {
    title: 'More systems',
    titleHi: 'अन्य पद्धतियाँ',
    items: [
      {
        id: 'kp',
        label: 'KP chart',
        labelHi: 'केपी कुंडली',
        action: { kind: 'kp', section: 'chart' },
      },
      {
        id: 'kpSignificators',
        label: 'KP significators',
        labelHi: 'केपी कारक',
        action: { kind: 'kp', section: 'significators' },
      },
      {
        id: 'kpPromises',
        label: 'KP promises',
        labelHi: 'केपी वादा',
        action: { kind: 'kp', section: 'promises' },
      },
      {
        id: 'kpTimeline',
        label: 'KP timing (when?)',
        labelHi: 'केपी समय (कब?)',
        action: { kind: 'kp', section: 'timeline' },
      },
      {
        id: 'kpRuling',
        label: 'Ruling planets now',
        labelHi: 'अभी के शासक ग्रह',
        action: { kind: 'kp', section: 'ruling' },
      },
      {
        id: 'kpHorary',
        label: 'KP question (1–249)',
        labelHi: 'केपी प्रश्न (1–249)',
        action: { kind: 'kpHorary' },
      },
      {
        id: 'kpRectify',
        label: 'Check birth time',
        labelHi: 'जन्म समय जाँचें',
        action: { kind: 'kpRectify' },
      },
      {
        id: 'varshphal',
        label: 'Varshphal',
        labelHi: 'वर्षफल',
        action: { kind: 'varshphal' },
      },
      {
        id: 'lalKitab',
        label: 'Lal Kitab chart',
        labelHi: 'लाल किताब कुंडली',
        action: { kind: 'lalKitab', section: 'chart' },
      },
      {
        id: 'lalKitabReading',
        label: 'Lal Kitab reading',
        labelHi: 'लाल किताब फलादेश',
        action: { kind: 'lalKitab', section: 'reading' },
      },
      {
        id: 'lalKitabRemedies',
        label: 'Lal Kitab remedies',
        labelHi: 'लाल किताब उपाय',
        action: { kind: 'lalKitab', section: 'remedies' },
      },
      {
        id: 'lalKitabRin',
        label: 'Lal Kitab family debts',
        labelHi: 'लाल किताब पितृ ऋण',
        action: { kind: 'lalKitab', section: 'rinPitri' },
      },
      {
        id: 'lalKitabVarshphal',
        label: 'Lal Kitab varshphal',
        labelHi: 'लाल किताब वर्षफल',
        action: { kind: 'lalKitab', section: 'varshphal' },
      },
      {
        id: 'lalKitabCombos',
        label: 'Lal Kitab planets together',
        labelHi: 'लाल किताब ग्रहों का योग',
        action: { kind: 'lalKitab', section: 'combinations' },
      },
      {
        id: 'lalKitabLife',
        label: 'Lal Kitab life areas',
        labelHi: 'लाल किताब जीवन के क्षेत्र',
        action: { kind: 'lalKitab', section: 'lifeAreas' },
      },
      {
        id: 'lalKitabMakaan',
        label: 'Lal Kitab house (makaan)',
        labelHi: 'लाल किताब मकान',
        action: { kind: 'lalKitab', section: 'makaan' },
      },
      {
        id: 'lalKitabCorrection',
        label: 'Lal Kitab chart check (palm, life)',
        labelHi: 'लाल किताब कुंडली जाँच (हस्त, जीवन)',
        action: { kind: 'lalKitab', section: 'correction' },
      },
      {
        id: 'lalKitabMind',
        label: 'Lal Kitab mind profile',
        labelHi: 'लाल किताब दिमाग़ी खाने',
        action: { kind: 'lalKitab', section: 'mind' },
      },
      {
        id: 'lalKitabPlanets',
        label: 'Lal Kitab planets',
        labelHi: 'लाल किताब ग्रह',
        action: { kind: 'lalKitab', section: 'planets' },
      },
      {
        id: 'lalKitabFacts',
        label: 'Lal Kitab chart facts',
        labelHi: 'लाल किताब टेवे की बातें',
        action: { kind: 'lalKitab', section: 'facts' },
      },
      {
        id: 'milan',
        label: 'Kundli Milan',
        labelHi: 'कुंडली मिलान',
        action: { kind: 'milan' },
      },
    ],
  },
  {
    title: 'Ask and share',
    titleHi: 'पूछें और साझा करें',
    items: [
      {
        id: 'chat',
        label: 'Ask about your chart',
        labelHi: 'अपनी कुंडली से पूछें',
        action: { kind: 'chat' },
      },
      {
        id: 'pdf',
        label: 'Download / print kundali (PDF)',
        labelHi: 'डाउनलोड/प्रिंट कुंडली (पीडीएफ)',
        action: { kind: 'pdf' },
      },
    ],
  },
];

export const menuLabel = (item: KundaliMenuItem, lang: Language): string =>
  lang === 'hi' ? item.labelHi : item.label;

export const sectionTitle = (s: KundaliMenuSection, lang: Language): string =>
  lang === 'hi' ? s.titleHi : s.title;

/** The drawer item matching the open view, so it can be highlighted. */
export function activeMenuId(view: {
  system: KundaliSystem;
  tab: KundaliTab;
  chartKey: string;
  kpSection: KpSection;
  lkSection?: LkSection;
}): string | undefined {
  const { system, tab, chartKey, kpSection, lkSection = 'chart' } = view;
  const items = KUNDALI_MENU.flatMap(s => s.items);
  if (system === 'lalKitab')
    return (
      items.find(
        i => i.action.kind === 'lalKitab' && i.action.section === lkSection,
      )?.id ?? 'lalKitab'
    );
  if (system === 'kp')
    return items.find(
      i => i.action.kind === 'kp' && i.action.section === kpSection,
    )?.id;
  const exact = items.find(
    i =>
      i.action.kind === 'tab' &&
      i.action.tab === tab &&
      i.action.chartKey === chartKey,
  );
  if (exact) return exact.id;
  if (tab === 'chart') return /^D\d+$/.test(chartKey) ? 'vargas' : 'chart';
  return items.find(i => i.action.kind === 'tab' && i.action.tab === tab)?.id;
}

const dms = (value: number, pos: string, neg: string): string => {
  const abs = Math.abs(value);
  const deg = Math.floor(abs);
  const min = Math.round((abs - deg) * 60);
  const [d, m] = min === 60 ? [deg + 1, 0] : [deg, min];
  return `${d}°${String(m).padStart(2, '0')}′${value < 0 ? neg : pos}`;
};

/** 32.28, 75.65 → "32°17′N 75°39′E". */
export const coordLabel = (latitude: number, longitude: number): string =>
  `${dms(latitude, 'N', 'S')} ${dms(longitude, 'E', 'W')}`;

/** "1981-12-23T09:40:00" → "23 Dec 1981 · 09:40" (wall-clock time at the birthplace). */
export function birthLine(
  birthDateTime: string,
  lang: Language = 'en',
): string {
  const [date, time = ''] = birthDateTime.split('T');
  const day = formatCalendarDate(date ?? '', lang);
  const hm = time.slice(0, 5);
  return [day, hm].filter(Boolean).join(' · ');
}

/** "Pathankot · 32°17′N 75°39′E · Asia/Kolkata". */
export const placeLine = (p: {
  place: string;
  latitude: number;
  longitude: number;
  timezone: string;
}): string =>
  [p.place, coordLabel(p.latitude, p.longitude), p.timezone]
    .filter(Boolean)
    .join(' · ');
