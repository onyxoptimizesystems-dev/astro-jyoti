import type {
  PredictionFactor,
  PredictionTone,
} from '@/services/api/modules/astrology/types';

/** Label and Badge tone for each overall reading. */
export const PREDICTION_TONES: Record<
  PredictionTone,
  { label: string; badge: 'success' | 'warning' | 'danger' }
> = {
  favourable: { label: 'Favourable', badge: 'success' },
  mixed: { label: 'Mixed', badge: 'warning' },
  challenging: { label: 'Needs care', badge: 'danger' },
};

/** Factors shown before "Show all"; the rest are behind the toggle. */
export const FACTORS_PREVIEW = 3;

export const factorSign = (f: PredictionFactor): '+' | '−' =>
  f.points > 0 ? '+' : '−';

export const visibleFactors = (
  factors: PredictionFactor[],
  expanded: boolean,
): PredictionFactor[] =>
  expanded ? factors : factors.slice(0, FACTORS_PREVIEW);
