import { useMemo, useState } from 'react';
import type {
  GrahaCode,
  LkCorrectionAnswers,
  LkLifeAnswer,
  LkPalmLine,
} from '@/services/api/modules/astrology';
import { toggleLife } from '@/utils/lkCorrection';
import { toggleCode } from '@/utils/lkMakaan';

/** Life and palm answers for the Lal Kitab chart check; tapping a chosen answer clears it. */
export function useLkCorrectionAnswers() {
  const [life, setLife] = useState<Partial<Record<GrahaCode, LkLifeAnswer>>>(
    {},
  );
  const [marks, setMarks] = useState<string[]>([]);
  const [line, setLine] = useState<LkPalmLine | undefined>();
  const answers: LkCorrectionAnswers = useMemo(
    () => ({ life, marks, line }),
    [life, marks, line],
  );
  return {
    answers,
    life,
    setLife: (g: GrahaCode, v: LkLifeAnswer) =>
      setLife(cur => toggleLife(cur, g, v)),
    marks,
    toggleMark: (code: string) => setMarks(cur => toggleCode(cur, code)),
    line,
    setLine: (v: LkPalmLine) => setLine(cur => (cur === v ? undefined : v)),
  };
}

export type LkCorrectionForm = ReturnType<typeof useLkCorrectionAnswers>;
