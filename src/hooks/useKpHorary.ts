import {
  GetKpHoraryArgs,
  useGetKpHoraryQuery,
} from '@/services/api/modules/astrology';
import { useDeviceLocation } from './useDeviceLocation';

export type HoraryQuestion = Pick<
  GetKpHoraryArgs,
  'number' | 'topic' | 'relation'
>;

/**
 * KP horary judged "here and now": waits for the device location, then asks. Nothing is fetched
 * until a question is given. Without a location the server judges at Jaipur.
 */
export function useKpHorary(question: HoraryQuestion | null) {
  const location = useDeviceLocation();
  const query = useGetKpHoraryQuery(
    { ...(question ?? { number: 0, topic: '' }), ...(location ?? {}) },
    { skip: !question || location === undefined },
  );
  return { query, usedDevice: Boolean(location) };
}
