import { useEffect, useState } from 'react';

/** True once `ms` has passed — keeps the splash on screen long enough to read. */
export function useMinimumDelay(ms: number): boolean {
  const [done, setDone] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setDone(true), ms);
    return () => clearTimeout(t);
  }, [ms]);
  return done;
}
