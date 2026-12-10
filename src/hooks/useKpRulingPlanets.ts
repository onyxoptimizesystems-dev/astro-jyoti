import { useGetKpRulingPlanetsQuery } from '@/services/api/modules/astrology';
import { useDeviceLocation } from './useDeviceLocation';

/**
 * KP Ruling Planets for "here and now": waits for the device location, then fetches.
 * Without a location (refused, off or no fix) the server judges at Jaipur. Asks for nothing
 * until `enabled`.
 */
export function useKpRulingPlanets(enabled = true) {
  const location = useDeviceLocation(enabled);
  const query = useGetKpRulingPlanetsQuery(location ?? undefined, {
    skip: !enabled || location === undefined,
  });
  return { query, usedDevice: Boolean(location) };
}
