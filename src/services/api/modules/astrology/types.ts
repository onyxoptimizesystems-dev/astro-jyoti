export interface BirthProfile {
  id: string;
  name: string;
  relation: 'self' | 'spouse' | 'child' | 'parent' | 'other';
  gender: 'male' | 'female' | 'other';
  /** Wall-clock time at the birthplace, "YYYY-MM-DDTHH:mm:ss" (no offset). */
  birthDateTime: string;
  place: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface CreateBirthProfileRequest {
  name: string;
  relation: BirthProfile['relation'];
  gender: BirthProfile['gender'];
  /** Local time at the birthplace, no offset — the server applies the place's timezone. */
  birthDateTime: string;
  placeId: string;
}

export interface Place {
  /** GeoNames id; send it back as `placeId`. */
  id: string;
  name: string;
  /** District, state and (outside India) country; may be empty. */
  region: string;
  latitude: number;
  longitude: number;
  timezone: string;
  /** The old / alternate name the search matched (e.g. "Bombay" for Mumbai); null otherwise. */
  alsoKnownAs: string | null;
}

export type PlanetCode =
  | 'Su'
  | 'Mo'
  | 'Ma'
  | 'Me'
  | 'Ju'
  | 'Ve'
  | 'Sa'
  | 'Ra'
  | 'Ke'
  | 'As';

/** One graha (or the lagna) in the birth chart. Mirrors backend `PlanetPosition`. */
export interface PlanetPosition {
  code: PlanetCode;
  name: string;
  /** Sidereal (Lahiri) longitude, 0–360°. */
  longitude: number;
  /** 1 = Mesha … 12 = Meena. */
  signNumber: number;
  sign: string;
  /** 1..12, counted from the lagna. */
  house: number;
  /** Position inside the sign, e.g. 12°04′31″. */
  degree: string;
  nakshatra: string;
  /** 1..4 */
  nakshatraPada: number;
  /** Vimshottari lord of the nakshatra, e.g. "Venus". */
  nakshatraLord: string;
  /** D9 sign, 1..12. */
  navamsaSign: number;
  retrograde: boolean;
  /** Within its combustion orb of the Sun (asta). */
  combust: boolean;
  /** Same sign in D1 and D9. */
  vargottama: boolean;
  dignity: 'exalted' | 'own' | 'friendly' | 'neutral' | 'enemy' | 'debilitated';
}

/** What one chart square needs: which graha sits in which house. */
export interface ChartPlacement {
  code: PlanetCode;
  sign: number;
  house: number;
  retrograde: boolean;
}

/** A chart drawn from a given first house (lagna, Moon, or the D9 lagna). */
export interface ChartView {
  /** Sign number in house 1. */
  ascSign: number;
  ascSignName: string;
  /** Sign number (1 = Mesha) in each house 1..12. */
  houseSigns: number[];
  placements: ChartPlacement[];
}

export interface Antardasha {
  planet: string;
  start: string;
  end: string;
  current: boolean;
}

export interface DashaPeriod {
  planet: string;
  /** YYYY-MM-DD; the first mahadasha starts at birth (its balance). */
  start: string;
  end: string;
  current: boolean;
  antardashas: Antardasha[];
}

export type PredictionArea =
  | 'career'
  | 'marriage'
  | 'health'
  | 'finance'
  | 'education';
export type PredictionTone = 'favourable' | 'mixed' | 'challenging';

export interface PredictionFactor {
  text: string;
  /** Points this fact added to the area score (negative = against). */
  points: number;
}

/** A rule-based reading for one life area. */
export interface Prediction {
  area: PredictionArea;
  title: string;
  tone: PredictionTone;
  score: number;
  text: string;
  /** The chart facts behind the score, strongest first. */
  factors: PredictionFactor[];
  /** The running maha or antar dasha lord rules or occupies this area. */
  activeNow: boolean;
  source: 'rule';
}

/** A short-lived link to the kundali PDF (POST /astrology/profiles/:id/report-link). */
export interface ReportLink {
  /** Path under the API base URL, with its signed token. */
  path: string;
  /** ISO time after which the link stops working. */
  expiresAt: string;
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface AstroChatRequest {
  profileId: string;
  /** The conversation so far, oldest first, ending with the new user question. */
  messages: ChatTurn[];
}

export interface AstroChatReply {
  reply: string;
  model: string;
}

export interface Kundali {
  profileId: string;
  name: string;
  lagnaSign: string;
  moonSign: string;
  nakshatra: string;
  /** Lahiri ayanamsa used, degrees. */
  ayanamsa: number;
  planets: PlanetPosition[];
  charts: {
    /** D1 Rashi chart from the lagna. */
    lagna: ChartView;
    /** Chandra kundali: D1 placements from the Moon's sign. */
    moon: ChartView;
    /** D9 Navamsa. */
    navamsa: ChartView;
    /** Lal Kitab: D1 placements with Mesha fixed in house 1. */
    lalKitab: ChartView;
  };
  /** Panchang at the moment of birth. */
  panchang: Panchang;
  avakhada: Avakhada;
  ghatak: Ghatak;
  friendship: Friendship;
  /** Bhava Chalit houses (Sripati): sandhi, madhya, sandhi. */
  bhavas: Bhava[];
  /** Grahas placed by bhava rather than by sign. */
  chalit: ChartView;
  /** Shodashvarga: the 16 divisional charts, D1 … D60. */
  vargas: VargaChart[];
  jaimini: Jaimini;
  ashtakavarga: Ashtakavarga;
  /** Six-fold strength of the seven grahas. */
  shadbala: Shadbala;
  dashas: DashaPeriod[];
  doshas: { name: string; present: boolean; note: string }[];
  /** Rule-based readings for career, marriage, health, finance and education. */
  predictions: Prediction[];
  predictionNotes: string[];
}

/** Panchang at the moment of birth, at the birthplace. */
export interface Panchang {
  /** Weekday by the Hindu day, which starts at sunrise. */
  weekday: string;
  vara: string;
  /** 1..30; 1–15 Shukla, 16–30 Krishna. */
  tithiNumber: number;
  paksha: 'Shukla' | 'Krishna';
  tithi: string;
  nakshatra: string;
  nakshatraPada: number;
  yoga: string;
  karana: string;
  /** HH:mm local time; null where the Sun does not rise or set that day. */
  sunrise: string | null;
  sunset: string | null;
  amantaMonth: string;
  purnimantaMonth: string;
  vikramSamvat: number;
  shakaSamvat: number;
}

/** A stretch of local clock time, HH:mm to HH:mm. */
export interface TimeRange {
  start: string;
  end: string;
}

/** Panchang for a calendar day at a place, read at sunrise, plus that day's Rahu Kaal. */
export interface DailyPanchang extends Panchang {
  /** YYYY-MM-DD at the place. */
  date: string;
  /** GeoNames id of the place. */
  placeId: string;
  /** "Jaipur, Rajasthan" */
  location: string;
  timezone: string;
  /** null where the Sun does not rise or set that day. */
  rahuKaal: TimeRange | null;
}

/** Avakhada chakra: the Moon-based birth summary used for naming and matching. */
export interface Avakhada {
  varna: string;
  vashya: string;
  yoni: string;
  gana: string;
  nadi: string;
  sign: string;
  signLord: string;
  nakshatra: string;
  nakshatraLord: string;
  charan: number;
  tithi: string;
  yoga: string;
  karana: string;
  yunja: string;
  tatva: string;
  nameAlphabet: string;
  paya: string;
}

/** Ghatak chakra for the Moon sign: what to avoid for important beginnings. */
export interface Ghatak {
  month: string;
  tithi: string;
  day: string;
  nakshatra: string;
  yoga: string;
  karana: string;
  prahar: number;
  moonSign: string;
}

export type Relation =
  | 'great-friend'
  | 'friend'
  | 'neutral'
  | 'enemy'
  | 'great-enemy';

/** Panchadha maitri; row = the graha judging, column = the other; diagonal null. */
export interface Friendship {
  grahas: Exclude<PlanetCode, 'As' | 'Ra' | 'Ke'>[];
  natural: (Relation | null)[][];
  temporary: (Relation | null)[][];
  compound: (Relation | null)[][];
}

export interface TransitPlanet {
  code: PlanetCode;
  name: string;
  signNumber: number;
  sign: string;
  degree: string;
  nakshatra: string;
  retrograde: boolean;
  houseFromLagna: number;
  houseFromMoon: number;
}

/** Gochar: where the grahas are at a moment, in the native's houses. */
export interface Transit {
  profileId: string;
  /** ISO 8601 UTC. */
  at: string;
  /** YYYY-MM-DD at the birthplace. */
  date: string;
  natalLagnaSign: string;
  natalMoonSign: string;
  chart: ChartView;
  planets: TransitPlanet[];
}

export type SevenGraha = Exclude<PlanetCode, 'As' | 'Ra' | 'Ke'>;

/** A point on the zodiac, e.g. a bhava middle or boundary. Mirrors backend `ZodiacPoint`. */
export interface ZodiacPoint {
  longitude: number;
  sign: string;
  degree: string;
}

/** One house of the Bhava Chalit: from sandhi to sandhi, with its middle (madhya). */
export interface Bhava {
  house: number;
  start: ZodiacPoint;
  middle: ZodiacPoint;
  end: ZodiacPoint;
}

/** One divisional chart of the Shodashvarga. */
export interface VargaChart {
  /** D1 … D60 */
  code: string;
  name: string;
  signifies: string;
  chart: ChartView;
}

export interface CharaKaraka {
  /** AK, AmK, BK, MK, PK, GK, DK */
  role: string;
  roleName: string;
  signifies: string;
  graha: SevenGraha;
  grahaName: string;
  degree: string;
}

/** Jaimini: chara karakas, Karakamsha and its charts. */
export interface Jaimini {
  charaKarakas: CharaKaraka[];
  karakamshaSign: string;
  /** D1 placements with the Karakamsha sign as house 1. */
  karakamsha: ChartView;
  /** D9 placements with the Karakamsha sign as house 1. */
  swamsa: ChartView;
}

export interface BhinnaAshtakavarga {
  graha: SevenGraha;
  /** Bindus per sign, index 0 = Mesha. */
  bindus: number[];
  total: number;
  prastara: { contributor: SevenGraha | 'As'; bindus: number[] }[];
}

export interface Ashtakavarga {
  bhinna: BhinnaAshtakavarga[];
  /** Sarvashtakavarga per sign, index 0 = Mesha. */
  sarva: number[];
}

/** Shad Bala of one graha, each part in virupas. Mirrors backend `ShadbalaRow`. */
export interface ShadbalaRow {
  graha: SevenGraha;
  sthana: number;
  dig: number;
  kala: number;
  cheshta: number;
  naisargika: number;
  /** Negative when malefic aspects outweigh benefic ones. */
  drik: number;
  total: number;
  rupas: number;
  requiredRupas: number;
  /** rupas ÷ requiredRupas; ≥ 1 is strong. */
  ratio: number;
  /** 1 = strongest. */
  rank: number;
}

export interface Shadbala {
  rows: ShadbalaRow[];
  notes: string[];
}

export type GrahaCode = Exclude<PlanetCode, 'As'>;

/** The four KP lords of a longitude. */
export interface KpLords {
  sign: GrahaCode;
  star: GrahaCode;
  sub: GrahaCode;
  subSub: GrahaCode;
}

export interface KpCusp {
  house: number;
  longitude: number;
  sign: string;
  degree: string;
  lords: KpLords;
}

export interface KpPlanet {
  code: PlanetCode;
  name: string;
  longitude: number;
  sign: string;
  degree: string;
  nakshatra: string;
  /** Placidus house, 1..12. */
  house: number;
  retrograde: boolean;
  lords: KpLords;
}

/** Houses a graha signifies at each level, A strongest. */
export interface KpPlanetSignificator {
  graha: GrahaCode;
  a: number[];
  b: number[];
  c: number[];
  d: number[];
}

/** Grahas signifying a house at each level, A strongest. */
export interface KpHouseSignificator {
  house: number;
  a: GrahaCode[];
  b: GrahaCode[];
  c: GrahaCode[];
  d: GrahaCode[];
}

/** Krishnamurti Paddhati chart. Mirrors backend `KpChart`. */
export interface KpChart {
  profileId: string;
  name: string;
  /** Krishnamurti ayanamsa, degrees. */
  ayanamsa: number;
  cusps: KpCusp[];
  planets: KpPlanet[];
  planetSignificators: KpPlanetSignificator[];
  houseSignificators: KpHouseSignificator[];
  chart: ChartView;
  notes: string[];
}

/** One of the five Tajika office-bearers of the year. */
export interface VarshphalOfficer {
  role: string;
  graha: GrahaCode;
  grahaName: string;
  basis: string;
}

export interface Muntha {
  signNumber: number;
  sign: string;
  /** House from the annual lagna. */
  house: number;
  lord: GrahaCode;
  lordName: string;
}

/** Tajika annual chart. Mirrors backend `Varshphal`. */
export interface Varshphal {
  profileId: string;
  name: string;
  year: number;
  /** Completed years at the return. */
  age: number;
  /** Solar return instant, ISO 8601 UTC. */
  pravesh: string;
  /** "YYYY-MM-DD HH:mm" at the birthplace. */
  praveshLocal: string;
  dayReturn: boolean;
  lagnaSign: string;
  muntha: Muntha;
  planets: PlanetPosition[];
  chart: ChartView;
  officers: VarshphalOfficer[];
  notes: string[];
}

/* ── Kundli Milan (GET /astrology/milan) ── */

export type MilanRole = 'boy' | 'girl';
export type KootaKey =
  | 'varna'
  | 'vashya'
  | 'tara'
  | 'yoni'
  | 'grahaMaitri'
  | 'gana'
  | 'bhakoot'
  | 'nadi';
export type MilanBand = 'excellent' | 'good' | 'average' | 'low';

/** One person's Moon-based traits that Guna Milan compares. */
export interface MilanPerson {
  role: MilanRole;
  profileId: string;
  name: string;
  moonSign: string;
  nakshatra: string;
  nakshatraPada: number;
  varna: string;
  vashya: string;
  yoni: string;
  gana: string;
  nadi: string;
  /** Lord of the Moon sign, e.g. "Mars". */
  moonSignLord: string;
  manglik: boolean;
  manglikNote: string;
}

export interface Koota {
  key: KootaKey;
  name: string;
  meaning: string;
  max: number;
  points: number;
  /** The compared value for each person. */
  boy: string;
  girl: string;
  note: string;
}

export interface MilanDosha {
  name: string;
  present: boolean;
  /** Present but reduced by a classical exception. */
  cancelled: boolean;
  note: string;
}

export interface Milan {
  boy: MilanPerson;
  girl: MilanPerson;
  kootas: Koota[];
  total: number;
  max: number;
  verdict: { band: MilanBand; label: string; text: string };
  doshas: MilanDosha[];
  notes: string[];
}

export interface MilanArgs {
  boyProfileId: string;
  girlProfileId: string;
}
