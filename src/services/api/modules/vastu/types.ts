/** Mirrors astro-backend src/modules/vastu (entities, interfaces, DTOs). */

export type PlanType = 'house' | 'flat' | 'office' | 'shop' | 'industrial' | 'society' | 'empty_plot';
export type PlanFileType = 'dxf' | 'dwg' | 'pdf' | 'image';
export type PlanStatus =
  | 'awaiting_upload'
  | 'uploaded'
  | 'parsing'
  | 'parsed'
  | 'model_draft'
  | 'confirmed'
  | 'failed';
export type AnalysisStatus = 'queued' | 'processing' | 'completed' | 'failed';
export type Direction8 = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';
export type ScoreBand = 'green' | 'amber' | 'red';

export interface Point {
  x: number;
  y: number;
}

/** Furniture / fitting inside a room (backend InteriorItem). */
export interface InteriorItem {
  id: string;
  type: string;
  label?: string;
  /** Bottom-left corner + size, drawing coordinates. */
  rect: { x: number; y: number; w: number; h: number };
  /** Facing on the drawing, degrees clockwise from up (0/90/180/270); null = not set. */
  facingDeg?: number | null;
}

export interface PlanModel {
  unit: 'ft' | 'm';
  northAngleDeg: number;
  plot: { boundary: Point[] };
  rooms: { id: string; type: string; label?: string; polygon: Point[]; interior?: { items: InteriorItem[] } }[];
  fixtures: { id: string; type: string; point: Point }[];
  entrance: { point: Point; label?: string } | null;
  plotDetails: PlotDetails;
}

/** Book-based plot shapes (Saral Vastu Shastra p.14–15). */
export type PlotShape =
  | 'square' | 'rectangle' | 'irregular' | 'gaumukhi' | 'shermukhi' | 'circle' | 'hexagon'
  | 'octagon' | 'oval' | 'triangle' | 'chariot' | 'double_chariot' | 't_shape' | 'stepped'
  | 'hand_fan' | 'bow' | 'semicircle' | 'drum' | 'tabla';
export type PlotCorner = 'NE' | 'SE' | 'SW' | 'NW';
export type Cardinal = 'N' | 'E' | 'S' | 'W';

export interface SiteDetails {
  soilColour?: 'white' | 'red' | 'green' | 'black' | null;
  pitRefill?: 'less' | 'equal' | 'more' | null;
  waterPit?: 'remains' | 'dry' | 'cracked' | null;
  finds?: string[];
  surroundings?: string[];
}

export interface StairDetails {
  climb?: 'E_TO_W' | 'N_TO_S' | 'W_TO_E' | 'S_TO_N' | null;
  turn?: 'clockwise' | 'anticlockwise' | 'straight' | null;
  steps?: number | null;
  under?: string | null;
  spiral?: boolean | null;
  visibleFromEntrance?: boolean | null;
  overMainDoor?: boolean | null;
  pillarBelow?: boolean | null;
}

export interface BuildingDetails {
  doorSides?: Cardinal[];
  doorCount?: number | null;
  windowCount?: number | null;
  bigWindowsSouthWest?: boolean | null;
  stairs?: StairDetails;
  shuttersOpen?: Direction8[];
  shuttersClosed?: Direction8[];
}

/** Answers about the land and building that the drawing cannot show. */
export interface PlotDetails {
  roadSides?: Direction8[];
  /** Legacy: lowest side. New plans use lowSides. */
  slopeTowards?: Direction8 | null;
  highSides?: (Direction8 | 'C')[];
  lowSides?: Direction8[];
  declaredShape?: PlotShape | null;
  extendedCorners?: PlotCorner[];
  cutCorners?: PlotCorner[];
  site?: SiteDetails;
  building?: BuildingDetails;
}

export interface VastuPlan {
  id: string;
  projectId: string;
  floorLabel: string;
  floorNumber: number;
  fileType: PlanFileType | null;
  originalFileName: string | null;
  status: PlanStatus;
  parseConfidence: number | null;
  planModel: PlanModel | null;
  parseReport: { warnings: string[] } | null;
  errorMessage: string | null;
  createdAt: string;
  /** GET /vastu/plans/:id only: signed download URL of the uploaded file. */
  fileUrl?: string | null;
}

/** Plot side lengths as the owner measured them (e.g. north 30 ft, west 40 ft). */
export interface PlotDimensions {
  unit: 'ft' | 'm';
  north?: number;
  south?: number;
  east?: number;
  west?: number;
}

export interface VastuProject {
  id: string;
  name: string;
  planType: PlanType;
  address: string | null;
  plotDimensions: PlotDimensions | null;
  createdAt: string;
  plans?: VastuPlan[];
  /** Latest completed analysis score, for list cards. */
  latestScore?: number | null;
}

export interface ResolvedRemedy {
  code: string;
  type: 'non_demolition' | 'placement' | 'structural' | 'ritual';
  titleEn: string;
  descriptionEn: string;
  titleHi?: string | null;
  descriptionHi?: string | null;
}

export interface Finding {
  number: number;
  ruleCode: string;
  subjectId: string;
  subjectLabel: string;
  severity: number;
  messageEn: string;
  remedies: ResolvedRemedy[];
}

export interface SubjectScore {
  subjectId: string;
  label: string;
  scope: string;
  score: number;
  band: ScoreBand;
}

export interface VastuAnalysisResult {
  overallScore: number;
  grade: 'excellent' | 'good' | 'average' | 'poor';
  band: ScoreBand;
  subjectScores: SubjectScore[];
  defects: Finding[];
  strengths: Finding[];
  geometry: {
    rooms: { id: string; label: string; zone8: Direction8; inBrahmasthan: boolean }[];
    entrance: { padaCode: string; padaDeity: string; zone8: Direction8 } | null;
    plot: { shape: string; cuts: { corner: string; missingPct: number }[] };
  };
  disclaimer: string;
}

export interface VastuAnalysis {
  id: string;
  planId: string;
  status: AnalysisStatus;
  planType: PlanType;
  inputModel: PlanModel;
  overallScore: number | null;
  grade: string | null;
  defectCount: number;
  result: VastuAnalysisResult | null;
  createdAt: string;
  completedAt: string | null;
}

export interface KnowledgeArticle {
  id: string;
  category: KnowledgeCategory;
  title: string;
  titleHi: string;
  summary: string;
  summaryHi?: string;
  readMinutes: number;
  /** Markdown-light paragraphs. */
  body?: string[];
  bodyHi?: string[];
  source?: { book: string; pages: string };
}

export type KnowledgeCategory =
  | 'basics' | 'land' | 'plot' | 'facing' | 'rooms' | 'interiors'
  | 'colours' | 'commercial' | 'remedies' | 'muhurat';

export interface CreateProjectRequest {
  name: string;
  planType: PlanType;
  address?: string;
  plotDimensions?: PlotDimensions;
}

export interface UpdateProjectRequest extends Partial<Omit<CreateProjectRequest, 'plotDimensions'>> {
  id: string;
  /** null clears the plot size. */
  plotDimensions?: PlotDimensions | null;
}

export interface CreatePlanRequest {
  projectId: string;
  /** 0 = ground floor … 3 = third floor (MAX_FLOOR_NUMBER). One plan per floor. */
  floorNumber: number;
  floorLabel?: string;
  fileType?: PlanFileType;
  fileName?: string;
  contentType?: string;
}

export interface CreatePlanResponse {
  plan: VastuPlan;
  upload: { uploadUrl: string; headers: Record<string, string> } | null;
}

// ── Muhurat (mirrors astro-backend vastu/interfaces/muhurat.interface.ts + dto/muhurat.dto.ts) ──

export type MuhuratActivity = 'bhoomi_pujan' | 'foundation' | 'griha_pravesh';
export type MuhuratVerdict = 'excellent' | 'good' | 'fair' | 'avoid';
export type MuhuratCheckStatus = 'good' | 'neutral' | 'avoid';
export type MuhuratCheckKey = 'weekday' | 'tithi' | 'nakshatra' | 'sunSign' | 'month' | 'adhikMaas' | 'bhoomiShayan';

export interface MuhuratCheck {
  key: MuhuratCheckKey;
  status: MuhuratCheckStatus;
  label: string;
  labelHi: string;
  detail: string;
  detailHi: string;
}

/** Panchang of a day with display names (taken at local sunrise). */
export interface MuhuratPanchang {
  vara: string;
  varaHi: string;
  tithi: string;
  tithiHi: string;
  /** 1–30 from Shukla Pratipada. */
  tithiNumber: number;
  paksha: 'shukla' | 'krishna';
  nakshatra: string;
  nakshatraHi: string;
  nakshatraNumber: number;
  yoga: string;
  yogaHi: string;
  lunarMonth: string;
  lunarMonthHi: string;
  adhikMaas: boolean;
  sunSign: string;
  sunSignHi: string;
  sunrise: string | null;
  sunset: string | null;
  rahuKaal: { start: string; end: string } | null;
  /** Local HH:MM the tithi changes, when that happens before sunset. */
  tithiEndsAt: string | null;
  /** Local HH:MM the nakshatra changes, when that happens before sunset. */
  nakshatraEndsAt: string | null;
}

export interface MuhuratDay {
  /** YYYY-MM-DD (local). */
  date: string;
  verdict: MuhuratVerdict;
  /** 0–100, higher is better. */
  score: number;
  panchang: MuhuratPanchang;
  checks: MuhuratCheck[];
}

export interface MuhuratActivityInfo {
  key: MuhuratActivity;
  title: string;
  titleHi: string;
  summary: string;
  summaryHi: string;
  tips: string[];
  tipsHi: string[];
  source: { book: string; pages: string };
}

export interface MuhuratPlace {
  name: string | null;
  lat: number;
  lon: number;
  tzOffsetMinutes: number;
}

export interface MuhuratResult {
  activity: MuhuratActivityInfo;
  place: MuhuratPlace;
  from: string;
  to: string;
  days: MuhuratDay[];
  counts: Record<MuhuratVerdict, number>;
  disclaimer: string;
}

/** GET /vastu/muhurat query (MuhuratQueryDto). */
export interface MuhuratQuery {
  activity: MuhuratActivity;
  /** YYYY-MM-DD, defaults to today at the place. */
  from?: string;
  /** 1–90, default 30. */
  days?: number;
  lat?: number;
  lon?: number;
  tzOffsetMinutes?: number;
  place?: string;
}

// ── Plans: re-parse (ReparsePlanDto) ──

export interface ReparsePlanRequest {
  planId: string;
  /** PDF only: 1-based page to parse. Omit to use the page with the most linework. */
  page?: number;
}

// ── Analyses: free score preview (PreviewAnalysisDto + VastuAnalysesService.preview) ──

export interface PreviewAnalysisRequest {
  planType: PlanType;
  model: PlanModel;
}

export interface AnalysisPreview {
  overallScore: number;
  grade: VastuAnalysisResult['grade'];
  band: ScoreBand;
  defectCount: number;
  majorDefectCount: number;
  strengthCount: number;
  disclaimer: string;
}

// ── Trace over photo (mirrors vastu/dto/trace.dto.ts + interfaces/trace.interface.ts) ──

export interface PixelRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type TraceNorth =
  | { source: 'drawing'; northAngleDeg: number }
  | { source: 'compass'; headingDeg: number; declinationDeg?: number };

/** POST /vastu/plans/:id/trace/rectify body (RectifyPhotoDto). */
export interface RectifyPhotoRequest {
  planId: string;
  /** Size of the image the user tapped on (as displayed, after EXIF rotation). */
  imageWidth: number;
  imageHeight: number;
  /** Plot corners in that image: top-left, top-right, bottom-right, bottom-left. */
  corners: Point[];
  unit: 'ft' | 'm';
  /** Real length of the top edge. */
  plotWidth: number;
  /** Real length of the side edge. */
  plotDepth: number;
}

/** PUT /vastu/plans/:id/trace body (TracePlanDto) — pixels of the corrected image. */
export interface TracePlanInput {
  rooms: { id: string; type: string; label?: string; polygon: Point[] }[];
  fixtures: { id: string; type: string; point: Point }[];
  entrance: { point: Point; label?: string } | null;
  /** Only for irregular plots; default is the corrected rectangle. */
  plotBoundary?: Point[];
  north: TraceNorth;
  plotDetails: PlotDetails;
}

export interface TraceInput extends Omit<TracePlanInput, 'plotBoundary'> {
  plotBoundary: Point[] | null;
}

export type SuggestionConfidence = 'high' | 'medium' | 'low';

export interface TraceSuggestions {
  rooms: { id: string; type: string; label: string | null; polygon: Point[]; confidence: SuggestionConfidence }[];
  fixtures: { id: string; type: string; point: Point; confidence: SuggestionConfidence }[];
  entrance: { point: Point; confidence: SuggestionConfidence } | null;
  northAngleDeg: number | null;
  notes: string[];
  warnings: string[];
  usage: { model: string; inputTokens: number; outputTokens: number };
  createdAt: string;
  forRectifiedAt: string;
}

/** Response of GET /trace and POST /trace/rectify (TraceSetup + signed imageUrl). */
export interface TraceSetup {
  unit: 'ft' | 'm';
  plotWidth: number;
  plotDepth: number;
  corners: Point[];
  tappedImageSize: { width: number; height: number };
  sourceImageSize: { width: number; height: number };
  rectifiedKey: string;
  rectifiedSize: { width: number; height: number };
  plotRect: PixelRect;
  unitsPerPixel: number;
  rectifiedAt: string;
  lastTrace: TraceInput | null;
  suggestions?: TraceSuggestions | null;
  imageUrl: string;
}

/** Response of POST /trace/suggest. `draft.north` is null when no arrow was found. */
export interface TraceSuggestResponse {
  cached: boolean;
  suggestions: TraceSuggestions;
  draft: Omit<TracePlanInput, 'north' | 'plotBoundary'> & { north: TraceNorth | null };
}

// ── Reference (GET /vastu/reference/*) ──

export interface DirectionInfo {
  code: Direction8 | 'C';
  nameEn: string;
  nameHi: string;
  sanskrit: string;
  bearingDeg: number | null;
  deity: string;
  planet: string | null;
  element: 'water' | 'fire' | 'earth' | 'air' | 'space' | null;
}

export interface ZoneInfo {
  code: string;
  parent: Direction8;
  startDeg: number;
  endDeg: number;
}

export interface EntrancePada {
  code: string;
  side: 'N' | 'E' | 'S' | 'W';
  index: number;
  deity: string;
}

export interface PlanTypeInfo {
  code: PlanType;
  description: string;
}
