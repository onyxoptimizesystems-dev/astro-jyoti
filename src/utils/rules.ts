/**
 * Rule library — pure form helpers. Validation mirrors astro-backend
 * rules/dto/rule.dto.ts (CreateRuleDto).
 */
import type {
  AppModuleName,
  CreateRuleRequest,
  Rule,
  RuleConfidence,
  RuleEffect,
  RuleStatus,
} from '@/services/api/modules/rules/types';

export const RULE_MODULES: readonly { value: AppModuleName; label: string }[] =
  [
    { value: 'vastu', label: 'Vastu' },
    { value: 'prashna', label: 'Prashna' },
    { value: 'samudrik', label: 'Samudrik' },
    { value: 'hast_rekha', label: 'Hast Rekha' },
    { value: 'astrology', label: 'Astrology' },
  ];

export const RULE_STATUSES: readonly { value: RuleStatus; label: string }[] = [
  { value: 'draft', label: 'Draft' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'archived', label: 'Archived' },
];

export const RULE_EFFECTS: readonly { value: RuleEffect; label: string }[] = [
  { value: 'dosha', label: 'Dosha' },
  { value: 'shubh', label: 'Shubh' },
  { value: 'neutral', label: 'Neutral' },
];

export const RULE_CONFIDENCES: readonly {
  value: RuleConfidence;
  label: string;
}[] = [
  { value: 'explicit', label: 'Explicit' },
  { value: 'interpreted', label: 'Interpreted' },
  { value: 'placeholder', label: 'Placeholder' },
];

export const SEVERITIES = ['1', '2', '3', '4', '5'] as const;

export const STATUS_TONE: Record<
  RuleStatus,
  'warning' | 'success' | 'danger' | 'neutral'
> = {
  draft: 'warning',
  approved: 'success',
  rejected: 'danger',
  archived: 'neutral',
};

export const EFFECT_TONE: Record<RuleEffect, 'danger' | 'success' | 'neutral'> =
  {
    dosha: 'danger',
    shubh: 'success',
    neutral: 'neutral',
  };

/** What the reviewer can do next from each status. */
export const REVIEW_ACTIONS: Record<
  RuleStatus,
  ('approved' | 'rejected' | 'archived')[]
> = {
  draft: ['approved', 'rejected'],
  approved: ['archived'],
  rejected: ['approved', 'archived'],
  archived: ['approved'],
};

/** Form state: every field as typed text, so half-typed JSON is kept. */
export interface RuleDraft {
  code: string;
  module: AppModuleName;
  scope: string;
  effect: RuleEffect;
  severity: (typeof SEVERITIES)[number];
  condition: string;
  resultEn: string;
  resultHi: string;
  conflictKey: string;
  remedyCodes: string;
  book: string;
  page: string;
  confidence: RuleConfidence;
}

export const pretty = (v: unknown): string => JSON.stringify(v, null, 2);

export const EMPTY_RULE_DRAFT: RuleDraft = {
  code: '',
  module: 'vastu',
  scope: 'room',
  effect: 'dosha',
  severity: '3',
  condition: pretty({
    and: [
      { '==': [{ var: 'type' }, 'kitchen'] },
      { in: [{ var: 'zone8' }, ['NE']] },
    ],
  }),
  resultEn: '',
  resultHi: '',
  conflictKey: '',
  remedyCodes: '',
  book: 'Saral Vastu Shastra',
  page: '',
  confidence: 'explicit',
};

export function ruleToDraft(r: Rule): RuleDraft {
  return {
    code: r.code,
    module: r.module,
    scope: r.scope,
    effect: r.effect,
    severity: String(
      Math.min(5, Math.max(1, r.severity)),
    ) as RuleDraft['severity'],
    condition: pretty(r.condition),
    resultEn: r.resultEn,
    resultHi: r.resultHi ?? '',
    conflictKey: r.conflictKey ?? '',
    remedyCodes: r.remedyCodes.join(', '),
    book: r.source.book,
    page: r.source.page ? String(r.source.page) : '',
    confidence: r.confidence,
  };
}

/** A JSON object from text, or an error message. */
export function parseJsonObject(
  text: string,
): { value: Record<string, unknown> } | { error: string } {
  try {
    const v: unknown = JSON.parse(text);
    if (v === null || typeof v !== 'object' || Array.isArray(v))
      return { error: 'Must be a JSON object, e.g. {"var": "type"}' };
    return { value: v as Record<string, unknown> };
  } catch (e) {
    return { error: `Not valid JSON: ${(e as Error).message}` };
  }
}

export type RuleDraftErrors = Partial<Record<keyof RuleDraft, string>>;

const CODE_RE = /^[A-Z0-9]+(-[A-Z0-9]+)+$/;

/** Field errors, or the request body when the draft is valid. */
export function draftToRequest(
  d: RuleDraft,
): { errors: RuleDraftErrors } | { request: CreateRuleRequest } {
  const errors: RuleDraftErrors = {};
  const code = d.code.trim().toUpperCase();
  if (!CODE_RE.test(code))
    errors.code = 'Use capitals and dashes, like VASTU-KITCHEN-003';
  const scope = d.scope.trim();
  if (!scope) errors.scope = 'Required, e.g. room, entrance, plot';
  else if (scope.length > 32) errors.scope = 'At most 32 characters';
  const cond = parseJsonObject(d.condition);
  if ('error' in cond) errors.condition = cond.error;
  if (!d.resultEn.trim()) errors.resultEn = 'Write what the user will read';
  const book = d.book.trim();
  if (!book) errors.book = 'Name the book this rule comes from';
  else if (book.length > 200) errors.book = 'At most 200 characters';
  const page = d.page.trim() ? Number(d.page) : undefined;
  if (page !== undefined && (!Number.isInteger(page) || page < 1))
    errors.page = 'A page number from 1';
  if (d.conflictKey.trim().length > 64)
    errors.conflictKey = 'At most 64 characters';
  if (Object.keys(errors).length || 'error' in cond) return { errors };

  const remedyCodes = d.remedyCodes
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
  return {
    request: {
      code,
      module: d.module,
      scope,
      condition: cond.value,
      effect: d.effect,
      severity: Number(d.severity),
      conflictKey: d.conflictKey.trim() || undefined,
      resultEn: d.resultEn.trim(),
      resultHi: d.resultHi.trim() || undefined,
      remedyCodes,
      source: { book, ...(page ? { page } : {}) },
      confidence: d.confidence,
    },
  };
}

/** "Saral Vastu Shastra, p. 87" */
export const sourceText = (s: Rule['source']): string =>
  [s.book, s.chapter, s.page ? `p. ${s.page}` : null]
    .filter(Boolean)
    .join(', ');

/** Only experts and admins can open the rule library (GET /rules is @Roles(ADMIN, EXPERT)). */
export const canReviewRules = (role?: string | null): boolean =>
  role === 'expert' || role === 'admin';
