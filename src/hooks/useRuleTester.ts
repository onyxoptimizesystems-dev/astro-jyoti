import { useCallback, useState } from 'react';
import { errorMessage } from '@/components/common';
import { useTestRuleMutation } from '@/services/api/modules/rules';
import { parseJsonObject, pretty } from '@/utils/rules';

const SAMPLE_FACTS = pretty({
  type: 'kitchen',
  zone8: 'SE',
  zone16: 'SSE',
  floorNumber: 0,
});

/**
 * Try a rule condition against sample facts (POST /rules/test). The result is
 * shown only while the facts are still the ones that were tested.
 */
export function useRuleTester(condition: Record<string, unknown>) {
  const [facts, setFactsText] = useState(SAMPLE_FACTS);
  const [factsError, setFactsError] = useState<string | null>(null);
  const [tested, setTested] = useState<string | null>(null);
  const [test, state] = useTestRuleMutation();

  const setFacts = useCallback((text: string) => {
    setFactsText(text);
    setFactsError(null);
  }, []);

  const run = useCallback(async () => {
    const parsed = parseJsonObject(facts);
    if ('error' in parsed) {
      setFactsError(parsed.error);
      return;
    }
    setTested(facts);
    await test({ condition, facts: parsed.value })
      .unwrap()
      .catch(() => undefined);
  }, [condition, facts, test]);

  const current = tested === facts && !state.isLoading;
  return {
    facts,
    setFacts,
    run,
    running: state.isLoading,
    matched: current ? state.data?.matched ?? null : null,
    error: factsError ?? (current ? errorMessage(state.error) ?? null : null),
  };
}
