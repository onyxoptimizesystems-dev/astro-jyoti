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
  /** The user's own chart (one per user); Home shows its running dasha. */
  isSelf: boolean;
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

/** A third-level (pratyantar) Vimshottari period. */
export interface Pratyantardasha {
  lord: GrahaCode;
  planet: string;
  start: string;
  end: string;
  current: boolean;
}

export interface Antardasha {
  lord: GrahaCode;
  planet: string;
  start: string;
  end: string;
  current: boolean;
  /** Only inside the running mahadasha (kept light); other mahadashas omit it. */
  pratyantars?: Pratyantardasha[];
}

export interface DashaPeriod {
  lord: GrahaCode;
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
  textHi: string;
  /** Points this fact added to the area score (negative = against). */
  points: number;
}

/** A rule-based reading for one life area. */
export interface Prediction {
  area: PredictionArea;
  title: string;
  titleHi: string;
  tone: PredictionTone;
  score: number;
  text: string;
  textHi: string;
  /** The chart facts behind the score, strongest first. */
  factors: PredictionFactor[];
  /** The running maha or antar dasha lord rules or occupies this area. */
  activeNow: boolean;
  source: 'rule';
  /** Book the rules follow (provisional until pages are confirmed). */
  citation: KundaliSource;
}

/** A short bilingual sentence. */
export interface HouseNote {
  text: string;
  textHi: string;
}

/** A graha placed in a house, with its reading and any modifiers (dignity, combustion…). */
export interface HouseOccupant {
  graha: GrahaCode;
  name: string;
  nameHi: string;
  text: string;
  textHi: string;
  notes: HouseNote[];
}

/** Bhava phal for one house: where its lord sits, and the grahas in it. */
export interface HouseReading {
  house: number;
  /** Classical name: Tanu, Dhana … */
  name: string;
  nameHi: string;
  theme: string;
  themeHi: string;
  sign: number;
  signName: string;
  signNameHi: string;
  lord: GrahaCode;
  lordName: string;
  lordNameHi: string;
  /** House the lord occupies, 1..12. */
  lordHouse: number;
  lordText: string;
  lordTextHi: string;
  lordNotes: HouseNote[];
  occupants: HouseOccupant[];
}

export interface HouseReadings {
  houses: HouseReading[];
  sources: { planets: KundaliSource; lords: KundaliSource };
  notes: HouseNote[];
}

export interface RemedyText {
  text: string;
  textHi: string;
}

/** Why a graha's remedies are suggested ("because …"). */
export interface RemedyReason extends RemedyText {
  code: string;
  kind: 'dosha' | 'weak' | 'dasha';
}

/** Remedies for one graha, with every reason that links it (K4). */
export interface RemedyItem {
  graha: GrahaCode;
  name: string;
  nameHi: string;
  reasons: RemedyReason[];
  /** Beej mantra in Devanagari and transliteration, with the traditional japa count. */
  mantra: {
    deva: string;
    latin: string;
    count: number;
    text: string;
    textHi: string;
  };
  daan: RemedyText;
  fast: RemedyText;
  practices: RemedyText[];
  /** Practices tied to a reason (e.g. a dosha). */
  extras: RemedyText[];
  /** Optional; only for a weak 1st/5th/9th lord that rules no 6th/8th/12th, never a node. */
  gemstone?: {
    name: string;
    nameHi: string;
    text: string;
    textHi: string;
    caution: string;
    cautionHi: string;
  };
  /** Why no gemstone is mentioned, when it is not. */
  gemstoneNote?: RemedyText;
}

export interface RemedyPlan {
  items: RemedyItem[];
  /** Shown when no item is linked. */
  general: RemedyText[];
  disclaimer: RemedyText;
  sources: Record<'mantra' | 'daan' | 'practice' | 'gemstone', KundaliSource>;
}

/** PATCH /astrology/profiles/:id — any field; a new date, time or place recomputes the chart. */
export type UpdateBirthProfileRequest = {
  id: string;
} & Partial<CreateBirthProfileRequest>;

/** Language of the kundali PDF. */
export type ReportLang = 'en' | 'hi';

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
  /** Yogini dasha (8 yoginis, 36-year cycle) from birth. */
  yogini: YoginiPeriod[];
  /** Readings for each dasha lord and for a sub-period lord counted from its parent. */
  dashaMeanings: DashaMeanings;
  doshas: Dosha[];
  /** Classical yogas found in the chart (bilingual, with sources). */
  yogas: KundaliYoga[];
  /** How the yogas were checked and how to read them (English, Hindi). */
  yogaNotes: { text: string; textHi: string }[];
  /** Rule-based readings for career, marriage, health, finance and education. */
  predictions: Prediction[];
  predictionNotes: string[];
  predictionNotesHi: string[];
  /** Bhava phal: each house's lord placement and occupants (bilingual, with sources). */
  houseReadings: HouseReadings;
  /** Upaya: remedies linked to doshas, weak grahas and weak dasha lords (bilingual, with sources). */
  remedies: RemedyPlan;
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
  notesHi: string[];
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
  /** No graha sits in its stars, so it gives its own houses strongly. */
  noneInStar: boolean;
}

export type KpAgencyVia = 'conjunction' | 'aspect' | 'star-lord' | 'sign-lord';

/** One graha a node acts for, and the houses it hands to the node. */
export interface KpNodeAgent {
  via: KpAgencyVia;
  graha: GrahaCode;
  houses: number[];
}

/** Rahu or Ketu with the grahas it acts for, strongest first. */
export interface KpNodeAgency {
  node: 'Ra' | 'Ke';
  agents: KpNodeAgent[];
}

export interface KpChainLink {
  level: 'planet' | 'star' | 'sub' | 'subSub';
  graha: GrahaCode;
  houses: number[];
}

/** A graha read through itself, its star lord, sub lord and sub-sub lord. */
export interface KpFourFold {
  graha: GrahaCode;
  chain: KpChainLink[];
}

export interface KpSource {
  book: string;
  part: number;
  pages: string;
}

export interface KpText {
  text: string;
  textHi: string;
}

export type KpPromiseStatus = 'promised' | 'mixed' | 'not-promised';

/** The natal promise of one matter, read from its cusp sub lord. Mirrors backend `KpPromise`. */
export interface KpPromise {
  matter: string;
  title: string;
  titleHi: string;
  cusp: number;
  cuspSubLord: GrahaCode;
  starLord: GrahaCode;
  subLord: GrahaCode;
  starHouses: number[];
  ownHouses: number[];
  subLordHouses: number[];
  favourable: number[];
  negating: number[];
  status: KpPromiseStatus;
  summary: string;
  summaryHi: string;
  reasons: KpText[];
  hints: KpText[];
  source: KpSource;
}

/** Mirrors backend `KpPromises`. */
export interface KpPromises {
  profileId: string;
  name: string;
  promises: KpPromise[];
  notes: KpText[];
}

/** A graha that signifies the favourable houses of a matter (KP timing). */
export interface KpTimingSignificator {
  graha: GrahaCode;
  /** Favourable houses it signifies. */
  houses: number[];
  /** Strongest level it reaches them by: a (strongest) … d. */
  level: 'a' | 'b' | 'c' | 'd';
}

/** One dasa › bhukti › antara period in which the matter can happen. */
export interface KpTimingWindow {
  dasa: GrahaCode;
  bhukti: GrahaCode;
  antara: GrahaCode;
  /** YYYY-MM-DD in the birth time zone. */
  start: string;
  end: string;
  /** Favourable houses the three lords cover together. */
  covers: number[];
  /** All favourable houses covered, and no lord signifies a negating house. */
  strength: 'strong' | 'partial';
  /** First day in the window when the Sun's sign and star lords both signify the matter. */
  sunDate: string | null;
  /** Period lords retrograde in transit at the window's start. */
  retrograde: GrahaCode[];
  text: string;
  textHi: string;
}

/** Timing of one matter: significators, the running period and the next windows. */
export interface KpTimeline {
  profileId: string;
  name: string;
  matter: string;
  title: string;
  titleHi: string;
  status: KpPromiseStatus;
  significators: KpTimingSignificator[];
  /** The period running today and whether all three lords signify the matter. */
  now: {
    dasa: GrahaCode;
    bhukti: GrahaCode;
    antara: GrahaCode;
    active: boolean;
    end: string;
  } | null;
  windows: KpTimingWindow[];
  notes: KpText[];
  source: KpSource;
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
  nodeAgency: KpNodeAgency[];
  fourFold: KpFourFold[];
  chart: ChartView;
  notes: KpText[];
}

/** One of the five Tajika office-bearers of the year. */
export interface VarshphalOfficer {
  role: string;
  roleHi: string;
  graha: GrahaCode;
  grahaName: string;
  basis: string;
  basisHi: string;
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
  notesHi: string[];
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
  nameHi: string;
  meaning: string;
  meaningHi: string;
  max: number;
  points: number;
  /** The compared value for each person. */
  boy: string;
  girl: string;
  boyHi: string;
  girlHi: string;
  note: string;
  noteHi: string;
}

export interface MilanDosha {
  name: string;
  nameHi: string;
  present: boolean;
  /** Present but reduced by a classical exception. */
  cancelled: boolean;
  note: string;
  noteHi: string;
}

export interface Milan {
  boy: MilanPerson;
  girl: MilanPerson;
  kootas: Koota[];
  total: number;
  max: number;
  verdict: {
    band: MilanBand;
    label: string;
    labelHi: string;
    text: string;
    textHi: string;
  };
  doshas: MilanDosha[];
  notes: string[];
  notesHi: string[];
}

export interface MilanArgs {
  boyProfileId: string;
  girlProfileId: string;
}

/** Where a yoga or dosha rule comes from. Page or verse missing → `note` says it is to confirm. */
export interface KundaliSource {
  book: string;
  chapter?: string;
  verse?: string;
  page?: number;
  note?: string;
  noteHi?: string;
}

export type YogaCategory =
  | 'mahapurusha'
  | 'raja'
  | 'dhana'
  | 'lunar'
  | 'solar'
  | 'viparita'
  | 'parivartana'
  | 'neecha-bhanga'
  | 'other';

/** A classical yoga found in the chart. */
export interface KundaliYoga {
  code: string;
  category: YogaCategory;
  effect: 'shubh' | 'ashubh';
  name: string;
  nameHi: string;
  /** The chart fact that forms it, e.g. "Jupiter in house 4 from the Moon". */
  why: string;
  whyHi: string;
  result: string;
  resultHi: string;
  grahas: GrahaCode[];
  /** False when a forming graha is combust or debilitated (without neecha bhanga). */
  strong: boolean;
  source: KundaliSource;
}

export type DoshaStatus = 'present' | 'mild' | 'reduced' | 'absent';

/** A Saturn period over the natal Moon: Sade Sati (12th, 1st, 2nd) or Dhaiya (4th, 8th). */
export interface SaturnPeriod {
  kind: 'sade-sati' | 'dhaiya';
  houses: number[];
  /** YYYY-MM-DD in the birth time zone. */
  start: string;
  end: string;
  current: boolean;
}

export interface Dosha {
  code: 'manglik' | 'kaal-sarp' | 'sade-sati' | 'guru-chandal' | 'grahan';
  name: string;
  nameHi: string;
  /** The dosha is formed in the chart (before any reducing factor). */
  present: boolean;
  status: DoshaStatus;
  note: string;
  noteHi: string;
  /** Factors that reduce the dosha, when it is formed. */
  reductions: { text: string; textHi: string }[];
  source: KundaliSource;
  /** Sade Sati only: the Saturn periods over the Moon in this lifetime. */
  periods?: SaturnPeriod[];
}

export interface YoginiAntardasha {
  yogini: string;
  yoginiHi: string;
  lord: GrahaCode;
  start: string;
  end: string;
  current: boolean;
}

/** One Yogini mahadasha; the first starts at birth (its balance). */
export interface YoginiPeriod {
  yogini: string;
  yoginiHi: string;
  lord: GrahaCode;
  /** Full length of this yogini, 1..8 years. */
  years: number;
  start: string;
  end: string;
  current: boolean;
  /** Only inside the running Yogini (kept light); other periods omit it. */
  antardashas?: YoginiAntardasha[];
}

export type DashaTone = 'supportive' | 'mixed' | 'testing';

/** What a graha's dasha tends to bring in this chart, from its houses and dignity. */
export interface DashaLordMeaning {
  lord: GrahaCode;
  name: string;
  nameHi: string;
  tone: DashaTone;
  text: string;
  textHi: string;
}

/** How a sub-period lord works with its parent, by its house counted from the parent lord. */
export interface DashaRelation {
  code: string;
  houses: number[];
  tone: DashaTone;
  text: string;
  textHi: string;
}

export interface DashaMeanings {
  lords: DashaLordMeaning[];
  relations: DashaRelation[];
  source: KundaliSource;
  notes: { text: string; textHi: string }[];
}

/** Where a graha comes in among the KP Ruling Planets. */
export type KpRulerRole =
  | 'lagna-star'
  | 'lagna-sign'
  | 'moon-star'
  | 'moon-sign'
  | 'day'
  | 'lagna-sub';

/** One Ruling Planet at the moment of judgement. */
export interface KpRuler {
  graha: GrahaCode;
  /** Roles it holds, strongest first; holding two or more makes it stronger. */
  roles: KpRulerRole[];
  /** For Rahu or Ketu: the Ruling Planet it stands for and how it is linked. */
  node: { for: GrahaCode; via: 'conjunction' | 'sign' | 'aspect' } | null;
  /** Retrograde now: gives results only after it turns direct. */
  retrograde: boolean;
  /** In the star of a retrograde planet: rejected (KSK). */
  rejected: boolean;
}

/** A coming day whose weekday lord, Moon star lord and Moon sign lord are all Ruling Planets. */
export interface KpRulingDay {
  date: string;
  dayLord: GrahaCode;
  moonStar: GrahaCode;
  moonSign: GrahaCode;
  /** Local time (HH:MM) from which the Moon is in that star and sign on that day. */
  from: string;
}

/** A stretch of time when the lagna's sign, star and sub lords are all Ruling Planets. */
export interface KpLagnaWindow {
  /** Local date and time, YYYY-MM-DDTHH:MM. */
  start: string;
  end: string;
  sign: GrahaCode;
  star: GrahaCode;
  sub: GrahaCode;
}

/** Ruling Planets at one moment and place, with the days and lagna times they point to. */
export interface KpRulingPlanets {
  /** Local date and time of judgement, YYYY-MM-DDTHH:MM. */
  at: string;
  timeZone: string;
  place: { id: string; name: string };
  /** Weekday counted sunrise to sunrise. */
  weekday: string;
  lagna: { longitude: number; sign: string; lords: KpLords };
  moon: { longitude: number; sign: string; nakshatra: string; lords: KpLords };
  /** Strongest first: lagna star, lagna sign, Moon star, Moon sign, day lord, lagna sub. */
  rulers: KpRuler[];
  /** Usable rulers (not rejected), in order. */
  set: GrahaCode[];
  days: KpRulingDay[];
  lagnaWindows: KpLagnaWindow[];
  notes: KpText[];
  source: KpSource;
}

/** How one possible birth lagna agrees with the Ruling Planets and the native's birth star. */
export interface KpRectifyChecks {
  /** Lagna sign lord is a Ruling Planet. */
  sign: boolean;
  /** Lagna star lord is a Ruling Planet. */
  star: boolean;
  /** Lagna sub lord is a Ruling Planet. */
  sub: boolean;
  /** Lagna sub-sub lord is a Ruling Planet (tie-breaker). */
  subSub: boolean;
  /** Lagna sub lord shows the Moon's star or sign lord, itself or through its star lord. */
  birthStar: boolean;
  /** Lagna sub lord sits in a retrograde planet's star: such a lagna is rejected. */
  retrograde: boolean;
}

/** Which clock a time was read on: as saved, or (war-time India) as standard IST. */
export type KpRectifyClock = 'recorded' | 'war-standard';

/** A stretch of birth time whose lagna lords fit the Ruling Planets. */
export interface KpRectifyCandidate {
  clock: KpRectifyClock;
  /** Wall-clock times on that clock, YYYY-MM-DDTHH:mm:ss. */
  start: string;
  end: string;
  /** The suggested moment: the middle of the best sub-sub inside the stretch. */
  suggested: string;
  /** The suggested moment as it would be saved on the profile (the place's own clock). */
  profileTime: string;
  /** Suggested minus recorded, in minutes, on the same clock. */
  offsetMinutes: number;
  /** The saved time falls inside this stretch (same sign, star and sub lords). */
  includesRecorded: boolean;
  lords: KpLords;
  lagnaLongitude: number;
  lagnaSign: string;
  checks: KpRectifyChecks;
  /** Sign, star and sub RPs count 1 each; the sub-sub RP and the birth-star link 0.5 each. */
  score: number;
}

/** "Is my birth time right?" by the Ruling Planets at the moment of asking. */
export interface KpRectification {
  profileId: string;
  name: string;
  recorded: {
    /** As saved, YYYY-MM-DDTHH:mm:ss. */
    time: string;
    lagnaLongitude: number;
    lagnaSign: string;
    lords: KpLords;
    checks: KpRectifyChecks;
    score: number;
    /** fits: no candidate scores higher; doubtful: a nearby time fits better. */
    verdict: 'fits' | 'doubtful';
  };
  /** Ruling Planets used for the judgement. */
  judgement: Pick<
    KpRulingPlanets,
    'at' | 'timeZone' | 'place' | 'weekday' | 'rulers' | 'set'
  >;
  windowMinutes: number;
  /** Set when the birth fell in war-time India and both clocks were tested. */
  warTime: KpText | null;
  candidates: KpRectifyCandidate[];
  notes: KpText[];
  source: KpSource;
}

/** One of the 249 horary parts: a sub of a star, split again where it crosses a sign. */
export interface KpHoraryPart {
  number: number;
  /** KP sidereal longitude where the part starts (the horary lagna), 0–360°. */
  start: number;
  end: number;
  sign: string;
  lords: KpLords;
}

/** Whose question it is: houses are counted from this house (1 = the querent). */
export interface KpHoraryRelation {
  key: string;
  title: string;
  titleHi: string;
  house: number;
  source: KpSource;
}

/** yes: promised; delayed: with delay or obstacles; no: denied; unclear: the chart is not fit to judge. */
export type KpHoraryVerdict = 'yes' | 'delayed' | 'no' | 'unclear';

/** KP horary: one question answered from a number 1–249 and the sky at the moment of asking. */
export interface KpHorary {
  number: number;
  topic: { matter: string; title: string; titleHi: string };
  relation: Pick<KpHoraryRelation, 'key' | 'title' | 'titleHi' | 'house'>;
  /** Local date and time of judgement, YYYY-MM-DDTHH:MM. */
  at: string;
  timeZone: string;
  place: { id: string; name: string };
  lagna: KpHoraryPart;
  /** Cusps from the number at the place; grahas for the moment of judgement. */
  chart: KpChart;
  /** Main cusp and houses after counting from the person's house. */
  cusp: number;
  favourable: number[];
  negating: number[];
  radical: {
    ok: boolean;
    lords: GrahaCode[];
    houses: number[];
    text: string;
    textHi: string;
  };
  promise: KpPromise;
  retrograde: { csl: boolean; star: boolean };
  verdict: KpHoraryVerdict;
  summary: string;
  summaryHi: string;
  reasons: KpText[];
  rulers: KpRuler[];
  set: GrahaCode[];
  /** Significators of the favourable houses that are also Ruling Planets. */
  fruitful: GrahaCode[];
  notes: KpText[];
  source: KpSource;
}

/** Topics and relations the horary screen offers (bundled from the backend). */
export interface KpHoraryOptions {
  count: number;
  topics: {
    matter: string;
    title: string;
    titleHi: string;
    note: string;
    noteHi: string;
  }[];
  relations: KpHoraryRelation[];
}

// ─── Lal Kitab (mirrors astro-backend interfaces/lal-kitab.interface.ts) ─────────────

export type LkRelationKind =
  | 'help'
  | 'ordinary'
  | 'takkar'
  | 'buniyad'
  | 'dhokha'
  | 'wall'
  | 'sudden';

/** Bilingual note with its book source ("AS p54", "LKE p3" …). */
export interface LkNote {
  code: string;
  en: string;
  hi: string;
  source: string;
}

export type LkTone = 'good' | 'bad' | 'mixed';

export interface LkPlanet {
  code: GrahaCode;
  house: number;
  with: GrahaCode[];
  pakka: boolean;
  uchch: boolean;
  neech: boolean;
  goodHouse: boolean;
  /** Fixed result (grahphal), not changed by remedies; otherwise rashiphal. */
  grahphal: boolean;
  kayam: boolean;
  sleeping: boolean;
  enemyInPakka: GrahaCode[];
  exaltedBy: GrahaCode[];
  ruinedBy: GrahaCode[];
  tone: LkTone;
  reasons: LkNote[];
  age: number;
  wakeEn: string;
  wakeHi: string;
}

export interface LkHouseState {
  house: number;
  planets: GrahaCode[];
  karak: GrahaCode[];
  waker: GrahaCode;
  sleeping: boolean;
  aspectedBy: { planet: GrahaCode; from: number; pct: number }[];
}

export interface LkAspect {
  from: number;
  to: number;
  pct: number;
  planets: GrahaCode[];
  targets: GrahaCode[];
}

export interface LkRelation {
  from: GrahaCode;
  fromHouse: number;
  to: GrahaCode;
  toHouse: number;
  kinds: LkRelationKind[];
  friendship: 'friend' | 'enemy' | 'equal';
}

export interface LkMasnui {
  of: [GrahaCode, GrahaCode];
  house: number;
  acts: GrahaCode;
  en: string;
  hi: string;
}

export interface LkRinPitri {
  planet: GrahaCode;
  house: number;
  by: GrahaCode[];
  en: string;
  hi: string;
  source: string;
}

export interface LkFortune {
  planet: GrahaCode | null;
  house: number | null;
  step: 'exalted' | 'home' | 'fist' | 'fallback' | 'none';
  en: string;
  hi: string;
}

/** GET /astrology/profiles/:id/lal-kitab — fixed-house chart and every grammar fact. */
export interface LkChart {
  profileId: string;
  name: string;
  houses: LkHouseState[];
  planets: LkPlanet[];
  aspects: LkAspect[];
  relations: LkRelation[];
  masnui: LkMasnui[];
  mars: { kind: 'nek' | 'bad'; reasons: LkNote[] };
  sathi: [GrahaCode, GrahaCode][];
  binmukabil: { pair: [GrahaCode, GrahaCode]; enemy: GrahaCode }[];
  earlierLater: {
    earlier: GrahaCode;
    later: GrahaCode;
    earlierHouse: number;
    laterHouse: number;
  }[];
  scapegoats: { planet: GrahaCode; passesTo: GrahaCode[] }[];
  chartKinds: LkNote[];
  eclipses: LkNote[];
  houseGroups: LkNote[];
  emptyHouseRules: LkNote[];
  rinPitri: LkRinPitri[];
  fist: { planets: GrahaCode[]; empty: boolean };
  fortune: { birth: LkFortune; moonChart: LkFortune };
  moonChart: { planet: GrahaCode; house: number }[];
  birthday: { planet: GrahaCode; weekday: number };
  birthTime: { planet: GrahaCode; actsFromHouse: number };
  minorYears: { year: number; house: number; planets: GrahaCode[] }[] | null;
  notes: LkNote[];
}

/** Bilingual text in Lal Kitab readings. */
export interface LkText {
  en: string;
  hi: string;
}

/** Lal Kitab P2: one planet's reading in its house. */
export interface LkGrahPhal {
  code: GrahaCode;
  house: number;
  tone: LkTone;
  fixed: boolean;
  title: LkText;
  text: LkText;
  alt: LkText | null;
  source: string;
  notes: LkNote[];
  timing: LkText;
  relatives: LkText;
  things: LkText;
  trades: LkText;
}

/** Lal Kitab P2: one house's reading. */
export interface LkKhanaPhal {
  house: number;
  planets: GrahaCode[];
  karak: GrahaCode[];
  waker: GrahaCode;
  sleeping: boolean;
  lines: LkNote[];
}

/** GET /astrology/profiles/:id/lal-kitab/predictions */
export interface LkPredictions {
  profileId: string;
  name: string;
  saar: LkNote[];
  grahPhal: LkGrahPhal[];
  khanaPhal: LkKhanaPhal[];
  kismat: LkNote[];
  dhokha: LkNote[];
  soya: LkNote[];
  drishti: LkNote[];
  notes: LkNote[];
}

/** P3: one Lal Kitab remedy suggested for the chart. */
export interface LkRemedyPick {
  /** Catalogue code, e.g. "cell-Sa-7", "pair-Ju-Ra", "quick-Sa". */
  code: string;
  planets: GrahaCode[];
  house: number | null;
  step:
    | 'wake'
    | 'enemy'
    | 'sinful'
    | 'troubled'
    | 'mercury'
    | 'combo'
    | 'quick';
  title: LkText;
  steps: { en: string[]; hi: string[] };
  reason: LkText;
  /** Days to keep it up (40–43); 1 for quick remedies. */
  days: number;
  source: string;
}

/** P3: an ancestral debt found in the chart, with its whole-family remedy. */
export interface LkRinRemedy {
  planet: GrahaCode;
  house: number;
  by: GrahaCode[];
  debt: LkText;
  steps: { en: string[]; hi: string[] };
  source: string;
}

export interface LkRemedies {
  profileId: string;
  name: string;
  rules: LkNote[];
  /** At most 3, in order. Start with the first. */
  active: LkRemedyPick[];
  more: LkRemedyPick[];
  combos: LkRemedyPick[];
  quick: LkRemedyPick[];
  donts: LkNote[];
  rinPitri: LkRinRemedy[];
  marriage: LkNote[];
  forEveryone: { en: string[]; hi: string[] };
  /** Book remedies for this chart left out for safety or respect (animals, ingestion, cremation grounds…). */
  omitted: number;
  notes: LkNote[];
}

/** P4: a planet's place in the year chart. */
export interface LkYearPlanet {
  planet: GrahaCode;
  birthHouse: number;
  house: number;
  tone: LkTone;
}

/** P4: Lal Kitab varshphal — one year of life (birthday to birthday), from the 120-year table. */
export interface LkVarshphal {
  profileId: string;
  name: string;
  /** Year of life shown, 1–120 (year 1 = birth to first birthday). */
  age: number;
  /** Year of life running today. */
  currentAge: number;
  /** ISO dates: this year runs from `from` up to the day before `to`. */
  from: string;
  to: string;
  /** Birth house K → year house `houseMap[K - 1]`. */
  houseMap: number[];
  planets: LkYearPlanet[];
  houses: { house: number; planets: GrahaCode[] }[];
  ruler: { planet: GrahaCode; from: number; to: number; text: LkText };
  peakMonth: {
    month: number;
    from: string;
    to: string;
    indian: LkText;
    text: LkText;
  };
  fortune: LkFortune;
  moonChart: { planet: GrahaCode; house: number }[];
  deceit: { planets: GrahaCode[]; notes: LkNote[] };
  mahadasha: {
    immune: boolean;
    reasons: LkNote[];
    watch: {
      planet: GrahaCode;
      years: number;
      /** Years of life the period covers, and the weaker ones inside it. */
      from: number;
      to: number;
      ages: number[];
      text: LkText;
    }[];
  };
  travel: {
    ketuHouse: number;
    text: LkText;
    avoid: { weekdays: number[]; days: LkText; direction: LkText } | null;
    source: string;
  };
  tithi: LkNote;
  remedies: { active: LkRemedyPick[]; quick: LkRemedyPick[]; notes: LkNote[] };
  notes: LkNote[];
}

export interface LkVarshphalArgs {
  profileId: string;
  /** Year of life 1–120; omit for the one running now. */
  age?: number;
}

/** P5: one pair of planets sharing a house, read in its good or troubled state. */
export interface LkPairReading {
  planets: [GrahaCode, GrahaCode];
  friendship: 'friend' | 'enemy' | 'equal';
  state: 'good' | 'troubled';
  title: LkText;
  text: LkText;
  /** P5b: the book's line for this pair in this house; the other side when only that is given. */
  houseLine: { side: 'good' | 'troubled'; text: LkText } | null;
  things: LkText | null;
  source: string;
}

/** P5b: a raj yoga from the book's table that the chart matches in full. */
export interface LkRajYoga {
  no: number;
  houses: { house: number; planets: GrahaCode[] }[];
  rest: number[] | null;
}

/** Three or more planets sharing a house, read for that house (AS p325–336). */
export interface LkGroupReading {
  planets: GrahaCode[];
  state: 'good' | 'mixed' | 'troubled';
  lines: LkText[];
  source: string;
}

/** P5: planets sharing one house. */
export interface LkCombo {
  house: number;
  planets: GrahaCode[];
  groups: LkGroupReading[];
  pairs: LkPairReading[];
  note: LkText | null;
}

/** P5: Lal Kitab combinations and life areas. */
export interface LkLife {
  profileId: string;
  name: string;
  combos: LkCombo[];
  /** P5b: raj yogas matched; empty for most charts. */
  rajYoga: { matched: LkRajYoga[]; total: number; notes: LkNote[] };
  marriage: { years: number[]; lines: LkNote[] };
  /** Gentle only: never a child's sex, never a childlessness verdict. */
  children: { lines: LkNote[]; practices: LkText[] };
  wealth: {
    /** Strongest first; weight is relative (0–100), not money. */
    sources: { planet: GrahaCode; house: number; source: LkText; weight: number }[];
    work: { planet: GrahaCode; area: LkText }[];
    notes: LkNote[];
  };
  /** Areas to look after for troubled planets — not medical advice. */
  health: {
    areas: { planet: GrahaCode; house: number; area: LkText }[];
    practices: LkText[];
    notes: LkNote[];
  };
  notes: LkNote[];
}

/* ---------- Lal Kitab P6 makaan (house) ---------- */

export type LkDoorDir = 'east' | 'west' | 'north' | 'south';
export type LkPlotShapeKind = 'regular' | 'bulge' | 'armless';

export interface LkMakaanMeasure {
  length: number;
  width: number;
  /** (length + width) × 3 − 1 */
  value: number;
  remainder: number;
  good: boolean;
  effect: LkText;
}

/** The eight directions of the home and its centre. */
export type LkSeatDir =
  | 'nw'
  | 'n'
  | 'ne'
  | 'w'
  | 'c'
  | 'e'
  | 'sw'
  | 's'
  | 'se';

export interface LkMakaanSeat {
  dir: LkSeatDir;
  place: LkText;
  ruler: GrahaCode;
  houses: number[];
  suits: LkText | null;
  /** Allowed here although a hostile planet rules them. */
  allows: LkText | null;
  hostile: GrahaCode[];
  planets: { code: GrahaCode; house: number; tone: LkTone }[];
}

export interface LkMakaanCourtyard {
  house: number;
  planets: GrahaCode[];
  courtyard: number;
  courtyardPlanets: GrahaCode[];
  judges: { code: GrahaCode; house: number; tone: LkTone }[];
  text: LkText;
}

export interface LkMakaan {
  profileId: string;
  name: string;
  saturn: { house: number; text: LkText; note: LkText; source: string };
  rooms: {
    house: number;
    side: 'right' | 'left';
    planets: { code: GrahaCode; tone: LkTone }[];
  }[];
  roomNote: LkText;
  /** Nine parts of the home, row by row with north at the top. */
  seats: LkMakaanSeat[];
  seatLines: LkNote[];
  courtyards: LkMakaanCourtyard[];
  chartLines: LkNote[];
  checklistSource: string;
  checklist: { code: string; planet: GrahaCode; text: LkText }[];
  signs: {
    planet: GrahaCode;
    house: number;
    tone: LkTone;
    signs: LkText[];
    text: LkText;
  }[];
  door: {
    dir: LkDoorDir;
    rank: number;
    text: LkText;
    remedy: LkText | null;
  } | null;
  plot: {
    corners: number | null;
    shape: LkPlotShapeKind;
    good: boolean | null;
    lines: LkText[];
  } | null;
  measures: LkMakaanMeasure[];
  beams: {
    count: number;
    remainder: number;
    text: LkText;
    direction: LkText;
  } | null;
  practices: { text: LkText; source: string }[];
  notes: LkNote[];
}

/** Answers about the house; every field optional. */
export interface LkMakaanAnswers {
  door?: LkDoorDir;
  corners?: number;
  shape?: LkPlotShapeKind;
  beams?: number;
  /** Room sizes in hand-lengths. */
  rooms?: { length: number; width: number }[];
  signs?: string[];
}

export interface LkMakaanArgs extends LkMakaanAnswers {
  profileId: string;
}

/* ---------- Lal Kitab P7: chart check (palm and life) ---------- */

export type LkLifeAnswer = 'good' | 'bad';
export type LkPalmLine = 'fish' | 'crow';

export interface LkCorrectionQuestion {
  planet: GrahaCode;
  areas: LkText;
  signs: LkText | null;
}

export interface LkPalmMark {
  code: string;
  name: LkText;
  place: { planet: GrahaCode; houses: number[] }[];
  meaning: LkText;
}

export interface LkCorrectionCheck {
  kind: 'life' | 'mark' | 'line';
  code: string;
  planet: GrahaCode;
  house: number;
  ok: boolean;
}

export interface LkCorrectionCandidate {
  /** Signs the lagna is moved: + later, − earlier, 0 = the birth chart. */
  shift: number;
  matched: number;
  checked: number;
  houses: { planet: GrahaCode; house: number }[];
  checks: LkCorrectionCheck[];
}

export interface LkCorrection {
  source: string;
  questions: LkCorrectionQuestion[];
  marks: LkPalmMark[];
  lines: { code: LkPalmLine; text: LkText }[];
  candidates: LkCorrectionCandidate[];
  best: number | null;
  verdict: LkText | null;
  readings: { code: string; name: LkText; meaning: LkText }[];
  notes: LkNote[];
}

export interface LkCorrectionAnswers {
  life: Partial<Record<GrahaCode, LkLifeAnswer>>;
  marks: string[];
  line?: LkPalmLine;
}

export interface LkCorrectionArgs extends LkCorrectionAnswers {
  profileId: string;
}

/* ---------- Lal Kitab P8: mind profile (brain houses) ---------- */

export interface LkMindQuality {
  no: number;
  house: number;
  planets: GrahaCode[];
  quality: LkText;
  text: LkText;
  strong: boolean;
  result: boolean;
}

export interface LkMind {
  source: string;
  houses: {
    house: number;
    planets: GrahaCode[];
    qualities: LkMindQuality[];
  }[];
  strong: LkMindQuality[];
  notes: LkNote[];
}
