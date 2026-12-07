import type { ModuleKey } from '@/utils/theme';

export interface SubscriptionPlan {
  id: 'plus_monthly' | 'plus_yearly';
  name: string;
  priceInr: number;
  period: 'month' | 'year';
  /** e.g. "Save 37%" */
  badge: string | null;
  features: string[];
}

export interface ReportPrice {
  module: ModuleKey;
  label: string;
  priceInr: number;
}

export interface PricingCatalog {
  plans: SubscriptionPlan[];
  reportPrices: ReportPrice[];
  freeTier: { module: ModuleKey; text: string }[];
}
