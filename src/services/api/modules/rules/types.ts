/** Mirrors astro-backend src/modules/rules (rule.entity.ts, dto/rule.dto.ts). Admin / expert only. */

export type AppModuleName = 'vastu' | 'prashna' | 'samudrik' | 'hast_rekha' | 'astrology';
export type RuleStatus = 'draft' | 'approved' | 'rejected' | 'archived';
export type RuleConfidence = 'explicit' | 'interpreted' | 'placeholder';
export type RuleEffect = 'dosha' | 'shubh' | 'neutral';

export interface RuleSource {
  book: string;
  page?: number;
  chapter?: string;
  note?: string;
}

export interface Rule {
  id: string;
  code: string;
  version: number;
  module: AppModuleName;
  scope: string;
  /** JSON-Logic condition evaluated against subject facts. */
  condition: Record<string, unknown>;
  effect: RuleEffect;
  severity: number;
  weight: number;
  priority: number;
  conflictKey: string | null;
  resultEn: string;
  resultHi: string | null;
  remedyCodes: string[];
  source: RuleSource;
  confidence: RuleConfidence;
  status: RuleStatus;
  approvedBy: string | null;
  approvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** GET /rules query (ListRulesQueryDto). */
export interface ListRulesQuery {
  page?: number;
  limit?: number;
  module?: AppModuleName;
  status?: RuleStatus;
  scope?: string;
}

/** POST /rules body (CreateRuleDto). */
export interface CreateRuleRequest {
  code: string;
  module: AppModuleName;
  scope: string;
  condition: Record<string, unknown>;
  effect: RuleEffect;
  severity: number;
  weight?: number;
  priority?: number;
  conflictKey?: string;
  resultEn: string;
  resultHi?: string;
  remedyCodes?: string[];
  source: RuleSource;
  confidence?: RuleConfidence;
}

/** PATCH /rules/:id body (UpdateRuleDto). Approved rules get a new draft version. */
export type UpdateRuleRequest = Partial<CreateRuleRequest> & { id: string };

/** POST /rules/:id/review body (ReviewRuleDto). */
export interface ReviewRuleRequest {
  id: string;
  status: 'approved' | 'rejected' | 'archived';
}

/** POST /rules/test body and response. */
export interface TestRuleRequest {
  condition: Record<string, unknown>;
  facts: Record<string, unknown>;
}
export interface TestRuleResponse {
  matched: boolean;
}
