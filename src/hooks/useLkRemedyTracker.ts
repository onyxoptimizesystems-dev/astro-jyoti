import { useCallback, useEffect, useState } from 'react';
import type { LkRemedyPick } from '@/services/api/modules/astrology';
import {
  LkTrackedRemedy,
  markDone,
  startRemedy,
} from '@/utils/lkRemedyTracker';
import { storage } from '@/utils/storage';

/** The one Lal Kitab remedy being tracked for a profile, kept on this device. */
export function useLkRemedyTracker(profileId: string) {
  const [tracked, setTracked] = useState<LkTrackedRemedy | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let live = true;
    setLoaded(false);
    storage.getLkRemedy<LkTrackedRemedy>(profileId).then(t => {
      if (!live) return;
      setTracked(t);
      setLoaded(true);
    });
    return () => {
      live = false;
    };
  }, [profileId]);

  const save = useCallback(
    (t: LkTrackedRemedy | null) => {
      setTracked(t);
      storage.setLkRemedy(profileId, t);
    },
    [profileId],
  );

  const start = useCallback(
    (pick: LkRemedyPick) => save(startRemedy(pick, new Date())),
    [save],
  );
  const markToday = useCallback(
    () => tracked && save(markDone(tracked, new Date())),
    [save, tracked],
  );
  const restart = useCallback(
    () =>
      tracked &&
      save(
        startRemedy(
          {
            code: tracked.code,
            days: tracked.days,
            title: { en: tracked.titleEn, hi: tracked.titleHi },
          },
          new Date(),
        ),
      ),
    [save, tracked],
  );
  const stop = useCallback(() => save(null), [save]);

  return { tracked, loaded, start, markToday, restart, stop };
}

export type LkRemedyTracker = ReturnType<typeof useLkRemedyTracker>;
