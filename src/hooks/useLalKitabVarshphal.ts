import { useGetLalKitabVarshphalQuery } from '@/services/api/modules/astrology';

/**
 * Lal Kitab varshphal for one year of life (`age` undefined = the year running now);
 * fetches nothing until `enabled` (the Varshphal section is open).
 */
export function useLalKitabVarshphal(
  profileId: string,
  age: number | undefined,
  enabled: boolean,
) {
  return useGetLalKitabVarshphalQuery({ profileId, age }, { skip: !enabled });
}

export type LalKitabVarshphalQuery = ReturnType<typeof useLalKitabVarshphal>;
