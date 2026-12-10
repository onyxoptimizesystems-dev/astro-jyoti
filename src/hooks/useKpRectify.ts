import { useGetKpRectifyQuery } from '@/services/api/modules/astrology';
import { useDeviceLocation } from './useDeviceLocation';

/**
 * KP birth-time check judged "here and now": waits for the device location, then fetches.
 * Without a location the server judges at the birthplace.
 */
export function useKpRectify(profileId: string, windowMinutes: number) {
  const location = useDeviceLocation();
  const query = useGetKpRectifyQuery(
    { profileId, windowMinutes, ...(location ?? {}) },
    { skip: location === undefined },
  );
  return { query, usedDevice: Boolean(location) };
}
