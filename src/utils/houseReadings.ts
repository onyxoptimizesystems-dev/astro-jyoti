/** Pure helpers for the house readings (bhava phal, K3) on the Kundali Insights tab. */
import type {
  HouseReading,
  HouseReadings,
} from '@/services/api/modules/astrology/types';
import { bi, KundaliLang, sourceLine } from '@/utils/kundaliYogas';

/** "House 10 · Karma" / "भाव 10 · कर्म". */
export const houseTitle = (h: HouseReading, lang: KundaliLang) =>
  bi(lang, `House ${h.house} · ${h.name}`, `भाव ${h.house} · ${h.nameHi}`);

/** "Vrishabha · lord Venus in house 2" in the chosen language. */
export const houseSubtitle = (h: HouseReading, lang: KundaliLang) =>
  bi(
    lang,
    `${h.signName} · lord ${h.lordName} in house ${h.lordHouse}`,
    `${h.signNameHi} · स्वामी ${h.lordNameHi} भाव ${h.lordHouse} में`,
  );


/** Both source lines (grahas in houses, house lords). */
export const houseSourceLines = (r: HouseReadings, lang: KundaliLang) => [
  `${bi(lang, 'Grahas in houses', 'भावों में ग्रह')} — ${sourceLine(
    r.sources.planets,
    lang,
  )}`,
  `${bi(lang, 'House lords', 'भाव स्वामी')} — ${sourceLine(r.sources.lords, lang)}`,
];

/** Occupied houses, as a one-line summary: "Grahas in 7 of 12 houses". */
export const occupiedSummary = (r: HouseReadings, lang: KundaliLang) => {
  const n = r.houses.filter(h => h.occupants.length > 0).length;
  return bi(
    lang,
    `Grahas in ${n} of 12 houses; every house read from its lord`,
    `12 में से ${n} भावों में ग्रह; हर भाव उसके स्वामी से पढ़ा गया`,
  );
};
