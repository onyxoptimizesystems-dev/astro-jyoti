import type { ReportSummary } from '../reports/types';

export interface HomeFeed {
  greetingName: string;
  dailyTip: { title: string; body: string };
  recentReports: ReportSummary[];
  unreadNotifications: number;
}
