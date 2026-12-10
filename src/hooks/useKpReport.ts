import { useState } from 'react';
import {
  useGetKpChartQuery,
  useGetKpPromisesQuery,
  useGetKpTimelineQuery,
} from '@/services/api/modules/astrology';
import { KpSection, kpNeeds } from '@/utils/kpSections';
import { useKpRulingPlanets } from './useKpRulingPlanets';

const DEFAULT_MATTER = 'marriage';

/**
 * KP data for one profile, fetching only what the shown sections need (nothing while
 * `sections` is empty, e.g. when the Kundali screen is on the Vedic view).
 */
export function useKpReport(profileId: string, sections: KpSection[]) {
  const need = kpNeeds(sections);
  const [matter, setMatter] = useState(DEFAULT_MATTER);
  const chart = useGetKpChartQuery(profileId, { skip: !need.chart });
  const promises = useGetKpPromisesQuery(profileId, { skip: !need.promises });
  const timeline = useGetKpTimelineQuery(
    { profileId, matter },
    { skip: !need.timeline },
  );
  const ruling = useKpRulingPlanets(need.ruling);
  return { chart, promises, timeline, ruling, matter, setMatter };
}

export type KpReport = ReturnType<typeof useKpReport>;
