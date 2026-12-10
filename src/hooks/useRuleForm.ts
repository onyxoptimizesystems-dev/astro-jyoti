import { useCallback, useEffect, useState } from 'react';
import { errorMessage } from '@/components/common';
import {
  Rule,
  useCreateRuleMutation,
  useGetRuleQuery,
  useUpdateRuleMutation,
} from '@/services/api/modules/rules';
import {
  draftToRequest,
  EMPTY_RULE_DRAFT,
  RuleDraft,
  RuleDraftErrors,
  ruleToDraft,
} from '@/utils/rules';

/**
 * Create a rule, or edit one (`ruleId`). Holds the draft and its field errors;
 * `save` resolves to the saved rule — for an approved rule that is a new draft
 * version with its own id.
 */
export function useRuleForm(ruleId?: string) {
  const existing = useGetRuleQuery(ruleId ?? '', { skip: !ruleId });
  const [create, createState] = useCreateRuleMutation();
  const [update, updateState] = useUpdateRuleMutation();
  const [draft, setDraft] = useState<RuleDraft>(EMPTY_RULE_DRAFT);
  const [errors, setErrors] = useState<RuleDraftErrors>({});
  const [loadedId, setLoadedId] = useState<string | null>(null);

  // Fill the form once the rule being edited has loaded.
  useEffect(() => {
    if (existing.data && loadedId !== existing.data.id) {
      setDraft(ruleToDraft(existing.data));
      setLoadedId(existing.data.id);
    }
  }, [existing.data, loadedId]);

  const set = useCallback(
    <K extends keyof RuleDraft>(key: K, value: RuleDraft[K]) => {
      setDraft(d => ({ ...d, [key]: value }));
      setErrors(e => (e[key] ? { ...e, [key]: undefined } : e));
    },
    [],
  );

  const save = useCallback(async (): Promise<Rule | null> => {
    const res = draftToRequest(draft);
    if ('errors' in res) {
      setErrors(res.errors);
      return null;
    }
    setErrors({});
    try {
      return ruleId
        ? await update({ id: ruleId, ...res.request }).unwrap()
        : await create(res.request).unwrap();
    } catch {
      return null;
    }
  }, [create, draft, ruleId, update]);

  const saveError = errorMessage((ruleId ? updateState : createState).error);

  return {
    existing,
    draft,
    set,
    errors,
    save,
    saving: createState.isLoading || updateState.isLoading,
    saveError,
    editingApproved: existing.data?.status === 'approved',
  };
}
