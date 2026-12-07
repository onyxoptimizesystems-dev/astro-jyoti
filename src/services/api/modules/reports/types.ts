import type { ModuleKey } from '@/utils/theme';

export type ReportStatus = 'processing' | 'ready' | 'failed';

/** One row in "My reports" — any module. `targetId` opens the right report screen. */
export interface ReportSummary {
  id: string;
  module: ModuleKey;
  title: string;
  subtitle: string;
  status: ReportStatus;
  /** 0..100 when the report has a score (Vastu). */
  score: number | null;
  targetId: string;
  createdAt: string;
}
