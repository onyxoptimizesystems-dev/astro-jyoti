import type {
  AnalysisPreview,
  KnowledgeArticle,
  MuhuratActivity,
  MuhuratActivityInfo,
  MuhuratResult,
  MuhuratVerdict,
  PlanModel,
  TracePlanInput,
  TraceSetup,
  TraceSuggestResponse,
  VastuAnalysis,
  VastuPlan,
  VastuProject,
} from '../api/modules/vastu/types';
import { daysAgo, MockHttpError, newId, paged, route } from './core';
import { floorLabel, MAX_FLOOR_NUMBER } from '@/utils/vastu';
import { interiorFindings } from '@/utils/interior';
import { reportsDb } from './home';
import knowledgeJson from '@/data/vastu/knowledge.json';
import muhuratActivitiesJson from '@/data/vastu/muhurat-activities.json';
import muhuratSampleJson from '@/data/vastu/muhurat-sample.json';
import referenceJson from '@/data/vastu/reference.json';
import { realToPixel, traceToModel } from '@/utils/trace';

const rect = (x0: number, y0: number, x1: number, y1: number) => [
  { x: x0, y: y0 },
  { x: x1, y: y0 },
  { x: x1, y: y1 },
  { x: x0, y: y1 },
];

/** A 40 × 60 ft house, north up (same sample the backend tests use). */
const demoModel: PlanModel = {
  unit: 'ft',
  northAngleDeg: 0,
  plot: { boundary: rect(0, 0, 40, 60) },
  rooms: [
    {
      id: 'mbed',
      type: 'master_bedroom',
      label: 'Master bed',
      polygon: rect(0, 0, 20, 20),
      interior: {
        items: [
          { id: 'bed-1', type: 'bed', label: 'Bed', rect: { x: 1, y: 1, w: 6, h: 6.5 }, facingDeg: 180 },
          { id: 'wardrobe-1', type: 'wardrobe', label: 'Wardrobe', rect: { x: 10, y: 0.5, w: 5, h: 2 } },
          { id: 'dressing_mirror-1', type: 'dressing_mirror', label: 'Mirror', rect: { x: 8, y: 19.5, w: 3, h: 0.5 } },
          { id: 'cash_locker-1', type: 'cash_locker', label: 'Locker', rect: { x: 0.5, y: 9, w: 2, h: 2 }, facingDeg: 0 },
        ],
      },
    },
    {
      id: 'kitchen',
      type: 'kitchen',
      label: 'Kitchen',
      polygon: rect(20, 0, 40, 20),
      interior: {
        items: [
          { id: 'cooking_stove-1', type: 'cooking_stove', label: 'Gas stove', rect: { x: 36.5, y: 1, w: 3, h: 2 }, facingDeg: 90 },
          { id: 'kitchen_sink-1', type: 'kitchen_sink', label: 'Sink', rect: { x: 36.5, y: 15, w: 3, h: 2 } },
          { id: 'refrigerator-1', type: 'refrigerator', label: 'Fridge', rect: { x: 21, y: 1, w: 2.5, h: 2.5 } },
          { id: 'water_purifier-1', type: 'water_purifier', label: 'Water purifier', rect: { x: 38.5, y: 18.5, w: 1, h: 1 } },
        ],
      },
    },
    { id: 'living', type: 'living_room', label: 'Living', polygon: rect(0, 20, 20, 40) },
    { id: 'dining', type: 'dining', label: 'Dining', polygon: rect(20, 20, 40, 40) },
    { id: 'bed2', type: 'bedroom', label: 'Bedroom', polygon: rect(0, 40, 20, 60) },
    { id: 'pooja', type: 'pooja_room', label: 'Pooja', polygon: rect(20, 40, 30, 60) },
    { id: 'study', type: 'study', label: 'Study', polygon: rect(30, 40, 40, 50) },
    { id: 'toilet', type: 'toilet', label: 'Toilet', polygon: rect(30, 50, 40, 60) },
  ],
  fixtures: [{ id: 'bore', type: 'borewell', point: { x: 38, y: 30 } }],
  entrance: { point: { x: 10, y: 60 }, label: 'Main door' },
  plotDetails: {
    roadSides: ['N'],
    highSides: ['SW', 'S', 'W'],
    lowSides: ['NE'],
    site: { soilColour: 'white', pitRefill: 'more', waterPit: 'remains', finds: ['conch'], surroundings: [] },
    building: {
      doorSides: ['N', 'E'],
      doorCount: 5,
      windowCount: 11,
      bigWindowsSouthWest: false,
      stairs: { climb: 'N_TO_S', turn: 'clockwise', steps: 11, under: 'store', visibleFromEntrance: false },
    },
  },
};

const DISCLAIMER =
  'For guidance and spiritual purposes only. This is a traditional interpretation, not a scientific, ' +
  'structural, medical, legal or financial assessment. Consult a qualified architect before any structural change.';

const demoAnalysis = (id: string, planId: string): VastuAnalysis => ({
  id,
  planId,
  status: 'completed',
  planType: 'house',
  inputModel: demoModel,
  overallScore: 74,
  grade: 'good',
  defectCount: 2,
  createdAt: daysAgo(1),
  completedAt: daysAgo(1),
  result: {
    overallScore: 74,
    grade: 'good',
    band: 'amber',
    subjectScores: [
      { subjectId: 'mbed', label: 'Master bed', scope: 'room', score: 94, band: 'green' },
      { subjectId: 'kitchen', label: 'Kitchen', scope: 'room', score: 94, band: 'green' },
      { subjectId: 'living', label: 'Living', scope: 'room', score: 70, band: 'amber' },
      { subjectId: 'dining', label: 'Dining', scope: 'room', score: 70, band: 'amber' },
      { subjectId: 'bed2', label: 'Bedroom', scope: 'room', score: 82, band: 'green' },
      { subjectId: 'pooja', label: 'Pooja', scope: 'room', score: 88, band: 'green' },
      { subjectId: 'study', label: 'Study', scope: 'room', score: 88, band: 'green' },
      { subjectId: 'toilet', label: 'Toilet', scope: 'room', score: 10, band: 'red' },
      { subjectId: 'entrance', label: 'Main door', scope: 'entrance', score: 94, band: 'green' },
    ],
    defects: [
      {
        number: 1,
        ruleCode: 'VASTU-TOILET-002',
        subjectId: 'toilet',
        subjectLabel: 'Toilet',
        severity: 5,
        messageEn: 'Toilet in the north-east is a major defect.',
        remedies: [
          {
            code: 'REM-TOILET-UPKEEP',
            type: 'non_demolition',
            titleEn: 'Toilet upkeep',
            descriptionEn:
              'Keep the toilet door closed and the space dry and clean; a bowl of sea salt, changed weekly, is a common traditional remedy.',
          },
          {
            code: 'REM-VASTU-PYRAMID',
            type: 'non_demolition',
            titleEn: 'Vastu pyramid in the affected zone',
            descriptionEn: 'Place a copper or brass Vastu pyramid in the north-east zone, as guided by your consultant.',
          },
          {
            code: 'REM-ARCHITECT',
            type: 'structural',
            titleEn: 'Structural correction (architect required)',
            descriptionEn: 'A permanent fix needs a structural change. Consult a qualified architect first.',
          },
        ],
      },
      {
        number: 2,
        ruleCode: 'VASTU-STORE-002',
        subjectId: 'study',
        subjectLabel: 'Study',
        severity: 2,
        messageEn: 'Heavy bookshelves in the north-east part of the study weigh down a light zone.',
        remedies: [
          {
            code: 'REM-NE-LIGHT',
            type: 'placement',
            titleEn: 'Keep the north-east light and clean',
            descriptionEn: 'Move heavy shelves to the south or west wall of the study.',
          },
        ],
      },
    ],
    strengths: [
      { number: 1, ruleCode: 'VASTU-KITCHEN-001', subjectId: 'kitchen', subjectLabel: 'Kitchen', severity: 4, messageEn: 'Kitchen in the south-east (Agni zone) is ideal.', remedies: [] },
      { number: 2, ruleCode: 'VASTU-MBED-001', subjectId: 'mbed', subjectLabel: 'Master bed', severity: 4, messageEn: 'Master bedroom in the south-west is ideal.', remedies: [] },
      { number: 3, ruleCode: 'VASTU-ENTRY-001', subjectId: 'entrance', subjectLabel: 'Main door', severity: 4, messageEn: 'Main entrance is in a traditionally favourable pada (N3, Mukhya).', remedies: [] },
      { number: 4, ruleCode: 'VASTU-PLOT-006', subjectId: 'plot', subjectLabel: 'Plot', severity: 3, messageEn: 'Plot slopes towards the north-east — favourable.', remedies: [] },
    ],
    geometry: {
      rooms: [
        { id: 'mbed', label: 'Master bed', zone8: 'SW', inBrahmasthan: false },
        { id: 'kitchen', label: 'Kitchen', zone8: 'SE', inBrahmasthan: false },
        { id: 'living', label: 'Living', zone8: 'W', inBrahmasthan: false },
        { id: 'dining', label: 'Dining', zone8: 'E', inBrahmasthan: false },
        { id: 'bed2', label: 'Bedroom', zone8: 'NW', inBrahmasthan: false },
        { id: 'pooja', label: 'Pooja', zone8: 'N', inBrahmasthan: false },
        { id: 'study', label: 'Study', zone8: 'NE', inBrahmasthan: false },
        { id: 'toilet', label: 'Toilet', zone8: 'NE', inBrahmasthan: false },
      ],
      entrance: { padaCode: 'N3', padaDeity: 'Mukhya', zone8: 'N' },
      plot: { shape: 'rectangle', cuts: [] },
    },
    disclaimer: DISCLAIMER,
  },
});

const plans: VastuPlan[] = [
  {
    id: 'plan_demo',
    projectId: 'prj_home',
    floorLabel: 'Ground floor',
    floorNumber: 0,
    fileType: 'dxf',
    originalFileName: 'ground-floor.dxf',
    status: 'confirmed',
    parseConfidence: 0.94,
    planModel: demoModel,
    parseReport: { warnings: [] },
    errorMessage: null,
    createdAt: daysAgo(2),
  },
  {
    id: 'plan_first',
    projectId: 'prj_home',
    floorLabel: 'First floor',
    floorNumber: 1,
    fileType: 'pdf',
    originalFileName: 'first-floor.pdf',
    status: 'parsed',
    parseConfidence: 0.78,
    planModel: { ...demoModel, rooms: demoModel.rooms.slice(0, 5) },
    parseReport: {
      warnings: [
        'No north arrow found; assumed north is up. Set true north on the correction screen.',
        '1 room(s) have no name — label them on the correction screen.',
      ],
    },
    errorMessage: null,
    createdAt: daysAgo(1),
  },
  {
    id: 'plan_shop',
    projectId: 'prj_shop',
    floorLabel: 'Shop floor',
    floorNumber: 0,
    fileType: 'image',
    originalFileName: 'shop-photo.jpg',
    status: 'uploaded',
    parseConfidence: null,
    planModel: null,
    parseReport: null,
    errorMessage: null,
    createdAt: daysAgo(5),
  },
];

const projects: VastuProject[] = [
  {
    id: 'prj_home',
    name: 'My home — Jaipur',
    planType: 'house',
    address: 'C-Scheme, Jaipur',
    plotDimensions: { unit: 'ft', north: 40, south: 40, east: 60, west: 60 },
    createdAt: daysAgo(2),
    latestScore: 74,
  },
  { id: 'prj_shop', name: 'Shop — MI Road', planType: 'shop', address: 'MI Road, Jaipur', plotDimensions: null, createdAt: daysAgo(5), latestScore: null },
];

/** Demo mode: add the plan's room-interior checks to the canned report. */
function withInteriorFindings(a: VastuAnalysis, model: PlanModel | null): VastuAnalysis {
  if (!model || !a.result) return a;
  // The report map draws the plan as saved (with its room interiors).
  a = { ...a, inputModel: model, result: a.result };
  const r = a.result!;
  const found = interiorFindings(model);
  if (!found.defects.length && !found.strengths.length) return a;
  const defects = [
    ...r.defects,
    ...found.defects.map((d, i) => ({
      ...d,
      number: r.defects.length + i + 1,
      ruleCode: 'VASTU-INT',
      severity: 2,
      remedies: [
        {
          code: 'REM-MOVE-INTERIOR',
          type: 'placement' as const,
          titleEn: 'Shift it within the room',
          descriptionEn: 'Move this item to the suggested part of the room — no construction needed.',
        },
      ],
    })),
  ];
  const strengths = [
    ...r.strengths,
    ...found.strengths.map((d, i) => ({ ...d, number: r.strengths.length + i + 1, ruleCode: 'VASTU-INT', severity: 2, remedies: [] })),
  ];
  return { ...a, defectCount: defects.length, result: { ...r, defects, strengths } };
}

const analyses: Record<string, VastuAnalysis> = {
  ana_demo: withInteriorFindings(demoAnalysis('ana_demo', 'plan_demo'), demoModel),
};
/** Latest analysis per plan. */
const analysisByPlan: Record<string, string> = { plan_demo: 'ana_demo' };

/** Book articles, exported from the backend (npm run export:vastu-app). */
const articles = knowledgeJson as KnowledgeArticle[];

const muhuratActivities = muhuratActivitiesJson as MuhuratActivityInfo[];
/**
 * Real backend results for Jaipur, 60 days from the last `npm run export:vastu-app`.
 * The mock slices the requested range out of it; if the range falls outside the
 * sample window it serves the window's start instead (rerun the export to move it).
 */
const muhuratSample = muhuratSampleJson as unknown as Record<MuhuratActivity, MuhuratResult>;

function muhuratFromSample(query: Record<string, string>): MuhuratResult {
  const sample = muhuratSample[query.activity as MuhuratActivity];
  if (!sample) throw new MockHttpError(400, 'activity must be one of bhoomi_pujan, foundation, griha_pravesh');
  const days = Math.min(90, Math.max(1, Number(query.days ?? 30)));
  const start = sample.days.findIndex(d => d.date >= (query.from ?? new Date().toISOString().slice(0, 10)));
  const slice = sample.days.slice(Math.max(0, start), Math.max(0, start) + days);
  const counts: Record<MuhuratVerdict, number> = { excellent: 0, good: 0, fair: 0, avoid: 0 };
  for (const d of slice) counts[d.verdict] += 1;
  return { ...sample, from: slice[0]?.date ?? sample.from, to: slice[slice.length - 1]?.date ?? sample.to, days: slice, counts };
}

const withPlans = (p: VastuProject): VastuProject => ({
  ...p,
  plans: plans.filter(pl => pl.projectId === p.id).sort((a, b) => a.floorNumber - b.floorNumber),
});

/** Trace-over-photo state per plan (backend: vastu_plans.trace_setup). */
const traces: Record<string, Omit<TraceSetup, 'imageUrl'>> = {};
/** Demo: corrected images are drawn at this many pixels per plan unit, with a margin. */
const MOCK_PX_PER_UNIT = 20;
const MOCK_MARGIN_PX = 40;

const traceView = (planId: string): TraceSetup => {
  const t = traces[planId];
  if (!t) throw new MockHttpError(409, 'This plan has not been straightened yet', 'CONFLICT');
  return { ...t, imageUrl: `https://mock-s3.local/plans/${planId}/rectified.jpg` };
};

const findPlan = (id: string) => {
  const plan = plans.find(p => p.id === id);
  if (!plan) throw new MockHttpError(404, 'Vastu plan not found', 'NOT_FOUND');
  return plan;
};

/** Demo AI suggestion: the sample house scaled onto the straightened plot. */
function mockSuggest(planId: string): TraceSuggestResponse {
  const t = traces[planId];
  if (!t) throw new MockHttpError(409, 'Straighten the photo before asking for suggestions', 'CONFLICT');
  const sx = t.plotWidth / 40;
  const sy = t.plotDepth / 60;
  const px = (p: { x: number; y: number }) => realToPixel({ x: p.x * sx, y: p.y * sy }, t);
  const rooms = demoModel.rooms.map((r, i) => ({
    id: r.id,
    type: r.type,
    label: r.label ?? null,
    polygon: r.polygon.map(px),
    confidence: (i % 3 === 2 ? 'medium' : 'high') as 'high' | 'medium',
  }));
  const fixtures = demoModel.fixtures.map(f => ({ ...f, point: px(f.point), confidence: 'low' as const }));
  const entrance = demoModel.entrance ? { point: px(demoModel.entrance.point), confidence: 'high' as const } : null;
  const suggestions = {
    rooms,
    fixtures,
    entrance,
    northAngleDeg: null,
    notes: ['Room names were read from the labels on the drawing.'],
    warnings: ['No north arrow found — tell us which way north is.', 'Check the borewell position; it was hard to read.'],
    usage: { model: 'demo', inputTokens: 0, outputTokens: 0 },
    createdAt: new Date().toISOString(),
    forRectifiedAt: t.rectifiedAt,
  };
  return {
    cached: false,
    suggestions,
    draft: {
      rooms: rooms.map(({ id, type, label, polygon }) => ({ id, type, ...(label ? { label } : {}), polygon })),
      fixtures: fixtures.map(({ id, type, point }) => ({ id, type, point })),
      entrance: entrance ? { point: entrance.point } : null,
      north: null,
      plotDetails: {},
    },
  };
}

export const vastuRoutes = [
  route('GET', '/vastu/projects', ({ query }) => paged(projects, query)),

  route('GET', '/vastu/projects/:id', ({ params }) => {
    const p = projects.find(x => x.id === params.id);
    if (!p) throw new MockHttpError(404, 'Vastu project not found', 'NOT_FOUND');
    return withPlans(p);
  }),

  route('POST', '/vastu/projects', ({ body }) => {
    if (!body?.name || body.name.length < 2) throw new MockHttpError(400, 'Give your property a name');
    const project: VastuProject = {
      id: newId('prj'),
      name: body.name,
      planType: body.planType,
      address: body.address || null,
      plotDimensions: body.plotDimensions ?? null,
      createdAt: new Date().toISOString(),
      latestScore: null,
    };
    projects.unshift(project);
    return project;
  }),

  route('PATCH', '/vastu/projects/:id', ({ params, body }) => {
    const p = projects.find(x => x.id === params.id);
    if (!p) throw new MockHttpError(404, 'Vastu project not found', 'NOT_FOUND');
    Object.assign(p, body);
    return withPlans(p);
  }),

  route('POST', '/vastu/projects/:id/plans', ({ params, body }) => {
    const floorNumber = Number(body?.floorNumber ?? 0);
    if (!Number.isInteger(floorNumber) || floorNumber < 0 || floorNumber > MAX_FLOOR_NUMBER) {
      throw new MockHttpError(400, 'floorNumber must be between 0 (ground) and 3 (third floor)');
    }
    const label = body?.floorLabel?.trim() || floorLabel(floorNumber);
    if (plans.some(p => p.projectId === params.id && p.floorNumber === floorNumber)) {
      throw new MockHttpError(409, `${label} already has a plan. Open it to make changes.`, 'CONFLICT');
    }
    const plan: VastuPlan = {
      id: newId('plan'),
      projectId: params.id,
      floorLabel: label,
      floorNumber,
      fileType: body?.fileType ?? null,
      originalFileName: body?.fileName ?? null,
      // Mock: pretend the upload + parse already happened, so the review screen has data.
      // "Draw by hand" (no file) starts empty, as on the backend.
      status: body?.fileType ? 'parsed' : 'model_draft',
      parseConfidence: body?.fileType ? (body.fileType === 'image' ? 0.62 : 0.9) : null,
      planModel: body?.fileType ? demoModel : null,
      parseReport: body?.fileType
        ? { warnings: body.fileType === 'image' ? ['Photo plan: check walls and room names carefully.'] : [] }
        : null,
      errorMessage: null,
      createdAt: new Date().toISOString(),
    };
    plans.push(plan);
    return { plan, upload: body?.fileType ? { uploadUrl: 'https://mock-s3.local/upload', headers: {} } : null };
  }),

  route('POST', '/vastu/plans/:id/upload-complete', ({ params }) => {
    const plan = plans.find(p => p.id === params.id);
    if (!plan) throw new MockHttpError(404, 'Vastu plan not found', 'NOT_FOUND');
    return plan;
  }),

  route('GET', '/vastu/plans/:id', ({ params }) => {
    const plan = plans.find(p => p.id === params.id);
    if (!plan) throw new MockHttpError(404, 'Vastu plan not found', 'NOT_FOUND');
    const fileUrl = plan.originalFileName ? `https://mock-s3.local/plans/${plan.id}/${plan.originalFileName}` : null;
    return { ...plan, fileUrl };
  }),

  route('GET', '/vastu/plans/:id/analyses', ({ params, query }) => {
    const id = analysisByPlan[params.id];
    return paged(id ? [analyses[id]] : [], query);
  }),

  route('PUT', '/vastu/plans/:id/model', ({ params, body }) => {
    const plan = plans.find(p => p.id === params.id);
    if (!plan) throw new MockHttpError(404, 'Vastu plan not found', 'NOT_FOUND');
    if (!body?.plot?.boundary || body.plot.boundary.length < 3) throw new MockHttpError(400, 'Draw the plot outline first');
    plan.planModel = body;
    plan.status = 'model_draft';
    return plan;
  }),

  route('POST', '/vastu/plans/:id/confirm', ({ params }) => {
    const plan = plans.find(p => p.id === params.id);
    if (!plan) throw new MockHttpError(404, 'Vastu plan not found', 'NOT_FOUND');
    if (!plan.planModel) throw new MockHttpError(422, 'Save the plan model before confirming');
    plan.status = 'confirmed';
    return plan;
  }),

  route('POST', '/vastu/plans/:id/analyses', ({ params }) => {
    const plan = plans.find(p => p.id === params.id);
    if (!plan) throw new MockHttpError(404, 'Vastu plan not found', 'NOT_FOUND');
    if (plan.status !== 'confirmed') throw new MockHttpError(409, 'Confirm the plan model before requesting an analysis', 'CONFLICT');
    const id = newId('ana');
    analyses[id] = withInteriorFindings(demoAnalysis(id, plan.id), plan.planModel);
    analysisByPlan[plan.id] = id;
    const project = projects.find(p => p.id === plan.projectId);
    if (project) project.latestScore = 74;
    reportsDb.unshift({
      id: newId('rep'),
      module: 'vastu',
      title: project?.name ?? 'Vastu report',
      subtitle: plan.floorLabel,
      status: 'ready',
      score: 74,
      targetId: id,
      createdAt: new Date().toISOString(),
    });
    return analyses[id];
  }),

  route('GET', '/vastu/analyses/:id', ({ params }) => {
    const a = analyses[params.id];
    if (!a) throw new MockHttpError(404, 'Vastu analysis not found', 'NOT_FOUND');
    return a;
  }),

  route('DELETE', '/vastu/projects/:id', ({ params }) => {
    const i = projects.findIndex(x => x.id === params.id);
    if (i < 0) throw new MockHttpError(404, 'Vastu project not found', 'NOT_FOUND');
    projects.splice(i, 1);
    for (let j = plans.length - 1; j >= 0; j--) if (plans[j].projectId === params.id) plans.splice(j, 1);
    return null;
  }),

  route('DELETE', '/vastu/plans/:id', ({ params }) => {
    const i = plans.findIndex(p => p.id === params.id);
    if (i < 0) throw new MockHttpError(404, 'Vastu plan not found', 'NOT_FOUND');
    plans.splice(i, 1);
    delete traces[params.id];
    return null;
  }),

  route('POST', '/vastu/plans/:id/parse', ({ params, body }) => {
    const plan = findPlan(params.id);
    if (!plan.fileType) throw new MockHttpError(409, 'This plan has no uploaded file to parse', 'CONFLICT');
    if (plan.fileType === 'image' || plan.fileType === 'dwg') {
      throw new MockHttpError(409, `Automatic parsing is not available for ${plan.fileType} files`, 'CONFLICT');
    }
    if (body?.page && plan.fileType !== 'pdf') throw new MockHttpError(409, 'page can only be chosen for PDF files', 'CONFLICT');
    // Mock: parsing finishes at once with a fresh proposal.
    plan.status = 'parsed';
    plan.planModel = demoModel;
    plan.parseConfidence = 0.9;
    plan.parseReport = { warnings: body?.page ? [`Parsed page ${body.page}.`] : [] };
    return plan;
  }),

  route('POST', '/vastu/analyses/preview', ({ body }): AnalysisPreview => {
    if (!body?.model?.plot?.boundary || body.model.plot.boundary.length < 3) {
      throw new MockHttpError(400, 'Draw the plot outline first');
    }
    const r = withInteriorFindings(demoAnalysis('preview', 'preview'), body.model).result!;
    return {
      overallScore: r.overallScore,
      grade: r.grade,
      band: r.band,
      defectCount: r.defects.length,
      majorDefectCount: r.defects.filter(d => d.severity >= 4).length,
      strengthCount: r.strengths.length,
      disclaimer: r.disclaimer,
    };
  }),

  route('POST', '/vastu/plans/:id/trace/rectify', ({ params, body }) => {
    const plan = findPlan(params.id);
    if (plan.fileType !== 'image') {
      throw new MockHttpError(409, 'Trace over photo needs a plan uploaded as an image (JPEG/PNG)', 'CONFLICT');
    }
    if (!Array.isArray(body?.corners) || body.corners.length !== 4) throw new MockHttpError(400, 'Tap all 4 plot corners');
    const plotRect = {
      x: MOCK_MARGIN_PX,
      y: MOCK_MARGIN_PX,
      width: Math.round(body.plotWidth * MOCK_PX_PER_UNIT),
      height: Math.round(body.plotDepth * MOCK_PX_PER_UNIT),
    };
    traces[plan.id] = {
      unit: body.unit,
      plotWidth: body.plotWidth,
      plotDepth: body.plotDepth,
      corners: body.corners,
      tappedImageSize: { width: body.imageWidth, height: body.imageHeight },
      sourceImageSize: { width: body.imageWidth, height: body.imageHeight },
      rectifiedKey: `plans/${plan.id}/rectified.jpg`,
      rectifiedSize: { width: plotRect.width + 2 * MOCK_MARGIN_PX, height: plotRect.height + 2 * MOCK_MARGIN_PX },
      plotRect,
      unitsPerPixel: 1 / MOCK_PX_PER_UNIT,
      rectifiedAt: new Date().toISOString(),
      lastTrace: null,
      suggestions: null,
    };
    plan.planModel = null;
    plan.status = 'uploaded';
    plan.errorMessage = null;
    return traceView(plan.id);
  }),

  route('GET', '/vastu/plans/:id/trace', ({ params }) => {
    findPlan(params.id);
    return traceView(params.id);
  }),

  route('POST', '/vastu/plans/:id/trace/suggest', ({ params, body }) => {
    findPlan(params.id);
    const cached = traces[params.id]?.suggestions;
    if (cached && !body?.refresh) {
      const fresh = mockSuggest(params.id);
      return { ...fresh, cached: true, suggestions: cached };
    }
    const res = mockSuggest(params.id);
    traces[params.id].suggestions = res.suggestions;
    return res;
  }),

  route('PUT', '/vastu/plans/:id/trace', ({ params, body }) => {
    const plan = findPlan(params.id);
    const t = traces[plan.id];
    if (!t) throw new MockHttpError(409, 'Straighten the photo before tracing', 'CONFLICT');
    const trace = body as TracePlanInput;
    if (!trace?.north) throw new MockHttpError(400, 'Tell us which way north is');
    plan.planModel = traceToModel(t, trace);
    t.lastTrace = { ...trace, plotBoundary: trace.plotBoundary ?? null };
    plan.status = 'model_draft';
    return plan;
  }),

  route('GET', '/vastu/reference/directions', () => referenceJson.directions),
  route('GET', '/vastu/reference/zones', () => referenceJson.zones),
  route('GET', '/vastu/reference/entrance-padas', () => referenceJson.entrancePadas),
  route('GET', '/vastu/reference/plan-types', () => referenceJson.planTypes),
  route('GET', '/vastu/reference/room-types', () => referenceJson.roomTypes),
  route('GET', '/vastu/reference/fixture-types', () => referenceJson.fixtureTypes),

  route('GET', '/vastu/knowledge', ({ query }) =>
    query.category ? articles.filter(a => a.category === query.category) : articles,
  ),

  route('GET', '/vastu/knowledge/:id', ({ params }) => {
    const a = articles.find(x => x.id === params.id);
    if (!a) throw new MockHttpError(404, 'Article not found', 'NOT_FOUND');
    return a;
  }),

  route('GET', '/vastu/muhurat/activities', () => muhuratActivities),

  route('GET', '/vastu/muhurat', ({ query }) => muhuratFromSample(query)),
];
