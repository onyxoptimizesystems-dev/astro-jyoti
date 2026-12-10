import type { KundaliLang } from './kundaliYogas';

/** Parts of the KP tab in Janam Kundali. Rectify and horary open their own screens. */
export type KpSection =
  | 'chart'
  | 'significators'
  | 'promises'
  | 'timeline'
  | 'ruling';

export const KP_SECTIONS: {
  value: KpSection;
  label: string;
  labelHi: string;
}[] = [
  { value: 'chart', label: 'Chart', labelHi: 'कुंडली' },
  { value: 'significators', label: 'Significators', labelHi: 'कारक' },
  { value: 'promises', label: 'Promises', labelHi: 'वादा' },
  { value: 'timeline', label: 'When?', labelHi: 'कब?' },
  { value: 'ruling', label: 'Ruling planets', labelHi: 'शासक ग्रह' },
];

/** Every section, in order: the full KP chart screen shows them all. */
export const ALL_KP_SECTIONS = KP_SECTIONS.map(s => s.value);

export const kpSectionOptions = (lang: KundaliLang) =>
  KP_SECTIONS.map(s => ({
    value: s.value,
    label: lang === 'hi' ? s.labelHi : s.label,
  }));

/** Which KP data the shown sections need, so nothing else is fetched. */
export function kpNeeds(sections: KpSection[]) {
  const has = (s: KpSection) => sections.includes(s);
  return {
    chart: has('chart') || has('significators'),
    promises: has('promises') || has('timeline'),
    timeline: has('timeline') || has('ruling'),
    ruling: has('ruling'),
  };
}
