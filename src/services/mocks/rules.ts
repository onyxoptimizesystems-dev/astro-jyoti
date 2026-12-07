import type { Rule } from '../api/modules/rules/types';
import { daysAgo, MockHttpError, newId, paged, route } from './core';

const rule = (r: Partial<Rule> & Pick<Rule, 'id' | 'code' | 'scope' | 'condition' | 'effect' | 'severity' | 'resultEn'>): Rule => ({
  version: 1,
  module: 'vastu',
  weight: 1,
  priority: 0,
  conflictKey: null,
  resultHi: null,
  remedyCodes: [],
  source: { book: 'Saral Vastu Shastra' },
  confidence: 'explicit',
  status: 'approved',
  approvedBy: 'usr_admin',
  approvedAt: daysAgo(10),
  createdAt: daysAgo(30),
  updatedAt: daysAgo(10),
  ...r,
});

/** Demo review queue (admin / expert); the real list comes from the rules table. */
const rules: Rule[] = [
  rule({
    id: 'rule_kitchen_se',
    code: 'VASTU-KITCHEN-001',
    scope: 'room',
    condition: { and: [{ '==': [{ var: 'type' }, 'kitchen'] }, { in: [{ var: 'zone8' }, ['SE']] }] },
    effect: 'shubh',
    severity: 4,
    resultEn: 'Kitchen in the south-east (Agni zone) is ideal.',
    conflictKey: 'kitchen-placement',
  }),
  rule({
    id: 'rule_toilet_ne',
    code: 'VASTU-TOILET-002',
    scope: 'room',
    condition: { and: [{ '==': [{ var: 'type' }, 'toilet'] }, { in: [{ var: 'zone8' }, ['NE']] }] },
    effect: 'dosha',
    severity: 5,
    resultEn: 'Toilet in the north-east is a major defect.',
    remedyCodes: ['REM-TOILET-UPKEEP', 'REM-VASTU-PYRAMID'],
  }),
  rule({
    id: 'rule_store_ne',
    code: 'VASTU-STORE-002',
    scope: 'room',
    condition: { and: [{ '==': [{ var: 'type' }, 'store_room'] }, { in: [{ var: 'zone8' }, ['NE']] }] },
    effect: 'dosha',
    severity: 2,
    resultEn: 'Heavy storage in the north-east weighs down a light zone.',
    confidence: 'interpreted',
    status: 'draft',
    approvedBy: null,
    approvedAt: null,
  }),
];

type Logic = unknown;

/** Tiny JSON-Logic subset (var, ==, !=, in, and, or, !) — enough for the demo test button. */
function evaluate(logic: Logic, facts: Record<string, unknown>): unknown {
  if (Array.isArray(logic)) return logic.map(l => evaluate(l, facts));
  if (logic === null || typeof logic !== 'object') return logic;
  const [op, raw] = Object.entries(logic as Record<string, Logic>)[0] ?? [];
  const args = (Array.isArray(raw) ? raw : [raw]).map(a => evaluate(a, facts));
  switch (op) {
    case 'var':
      return String(args[0] ?? '').split('.').reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], facts);
    case '==':
      return args[0] == args[1]; // eslint-disable-line eqeqeq
    case '!=':
      return args[0] != args[1]; // eslint-disable-line eqeqeq
    case 'in':
      return Array.isArray(args[1]) ? args[1].includes(args[0]) : String(args[1]).includes(String(args[0]));
    case 'and':
      return args.every(Boolean);
    case 'or':
      return args.some(Boolean);
    case '!':
      return !args[0];
    default:
      throw new MockHttpError(400, `Demo mode supports var, ==, !=, in, and, or, ! (got "${op}")`);
  }
}

const findRule = (id: string) => {
  const r = rules.find(x => x.id === id);
  if (!r) throw new MockHttpError(404, 'Rule not found', 'NOT_FOUND');
  return r;
};

export const rulesRoutes = [
  route('GET', '/rules', ({ query }) =>
    paged(
      rules.filter(
        r =>
          (!query.module || r.module === query.module) &&
          (!query.status || r.status === query.status) &&
          (!query.scope || r.scope === query.scope),
      ),
      query,
    ),
  ),

  route('POST', '/rules/test', ({ body }) => {
    if (!body?.condition || !body?.facts) throw new MockHttpError(400, 'condition and facts are required');
    return { matched: Boolean(evaluate(body.condition, body.facts)) };
  }),

  route('GET', '/rules/:id', ({ params }) => findRule(params.id)),

  route('POST', '/rules', ({ body }) => {
    if (!/^[A-Z0-9]+(-[A-Z0-9]+)+$/.test(body?.code ?? '')) throw new MockHttpError(400, 'code must look like VASTU-KITCHEN-003');
    // Same code again = the next version of that rule, as on the backend.
    const latest = rules.filter(r => r.code === body.code).reduce((m, r) => Math.max(m, r.version), 0);
    const created = rule({ ...body, id: newId('rule'), version: latest + 1, status: 'draft', approvedBy: null, approvedAt: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    rules.unshift(created);
    return created;
  }),

  route('PATCH', '/rules/:id', ({ params, body }) => {
    const r = findRule(params.id);
    if (r.status === 'approved') {
      // Approved rules are immutable: edits become a new draft version.
      const draft = { ...r, ...body, id: newId('rule'), version: r.version + 1, status: 'draft' as const, approvedBy: null, approvedAt: null, updatedAt: new Date().toISOString() };
      rules.unshift(draft);
      return draft;
    }
    Object.assign(r, body, { updatedAt: new Date().toISOString() });
    return r;
  }),

  route('POST', '/rules/:id/review', ({ params, body }) => {
    const r = findRule(params.id);
    if (!['approved', 'rejected', 'archived'].includes(body?.status)) throw new MockHttpError(400, 'status must be approved, rejected or archived');
    if (body.status === 'approved') {
      // Only one approved version per code at a time.
      rules.filter(x => x.code === r.code && x.status === 'approved').forEach(x => (x.status = 'archived'));
      r.approvedBy = 'usr_demo';
      r.approvedAt = new Date().toISOString();
    }
    r.status = body.status;
    r.updatedAt = new Date().toISOString();
    return r;
  }),
];
