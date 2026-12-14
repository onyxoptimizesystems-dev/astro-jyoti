import React from 'react';
import { SegmentedControl } from '@/components/common';
import { useLanguage } from '@/hooks/useLanguage';
import { KUNDALI_LANGS } from '@/utils/kundaliYogas';
import { moduleColors } from '@/utils/theme';

/** English / हिन्दी for every kundali screen (wraps the shared app language). */
export function LanguageSwitch() {
  const [lang, setLang] = useLanguage();
  return (
    <SegmentedControl
      segments={KUNDALI_LANGS}
      value={lang}
      onChange={setLang}
      color={moduleColors.astrology.main}
    />
  );
}
