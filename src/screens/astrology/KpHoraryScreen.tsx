import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import {
  AppText,
  FadeInView,
  HeroHeader,
  InfoNote,
  QueryView,
  Screen,
  SegmentedControl,
  SkeletonReport,
} from '@/components/common';
import {
  KpHoraryAskCard,
  KpHoraryReasonsCard,
  KpHoraryVerdictCard,
  KpPromiseCard,
} from '@/components/astrology';
import { HoraryQuestion, useKpHorary } from '@/hooks/useKpHorary';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import {
  DEFAULT_HORARY_RELATION,
  DEFAULT_HORARY_TOPIC,
  parseHoraryNumber,
  randomHoraryNumber,
} from '@/utils/kpHorary';
import { kpSourceLine } from '@/utils/kpPromises';
import { bi, KUNDALI_LANGS, KundaliLang } from '@/utils/kundaliYogas';
import { DISCLAIMER, DISCLAIMER_HI } from '@/utils/modules';
import { colors, moduleColors, spacing } from '@/utils/theme';

const C = moduleColors.astrology;

/** KP horary: one question answered from a number 1–249, judged here and now. */
export function KpHoraryScreen(_: MainScreenProps<typeof ROUTES.KP_HORARY>) {
  const [lang, setLang] = useState<KundaliLang>('en');
  const [topic, setTopic] = useState(DEFAULT_HORARY_TOPIC);
  const [relation, setRelation] = useState(DEFAULT_HORARY_RELATION);
  const [numberText, setNumberText] = useState('');
  const [asked, setAsked] = useState<HoraryQuestion | null>(null);
  const { query, usedDevice } = useKpHorary(asked);
  const number = parseHoraryNumber(numberText);

  // A changed question clears the old answer, so it is never shown against the wrong question.
  const edit =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v);
      setAsked(null);
    };

  return (
    <Screen
      header={
        <HeroHeader
          eyebrow="केपी प्रश्न"
          title={bi(lang, 'Ask a question', 'प्रश्न पूछें')}
          subtitle={bi(
            lang,
            'KP horary by number 1–249',
            'केपी प्रश्न — संख्या 1–249',
          )}
          from={C.dark}
          to={C.main}
          back
        />
      }
    >
      <SegmentedControl
        segments={KUNDALI_LANGS}
        value={lang}
        onChange={setLang}
      />
      <KpHoraryAskCard
        lang={lang}
        topic={topic}
        relation={relation}
        numberText={numberText}
        canAsk={number !== null}
        loading={query.isFetching}
        onTopic={edit(setTopic)}
        onRelation={edit(setRelation)}
        onNumber={edit(setNumberText)}
        onRandom={() => edit(setNumberText)(String(randomHoraryNumber()))}
        onAsk={() => number !== null && setAsked({ number, topic, relation })}
      />
      {asked ? (
        <QueryView query={query} skeleton={<SkeletonReport />}>
          {h => (
            <FadeInView style={styles.gap}>
              <KpHoraryVerdictCard
                data={h}
                lang={lang}
                usedDevice={usedDevice}
              />
              <KpHoraryReasonsCard reasons={h.reasons} lang={lang} />
              <KpPromiseCard promise={h.promise} lang={lang} />
              {h.notes.map(n => (
                <InfoNote key={n.text} text={bi(lang, n.text, n.textHi)} />
              ))}
              <AppText variant="caption" color={colors.textMuted}>
                {kpSourceLine(h.source, lang)}
              </AppText>
            </FadeInView>
          )}
        </QueryView>
      ) : (
        <InfoNote
          text={bi(
            lang,
            'Think of one question only, then give the first number from 1 to 249 that comes to mind. The answer is judged for this moment and where you are.',
            'केवल एक प्रश्न सोचें, फिर 1 से 249 तक जो संख्या पहले मन में आए वह दें। उत्तर इस क्षण और आपके स्थान के अनुसार देखा जाता है।',
          )}
        />
      )}
      <InfoNote text={bi(lang, DISCLAIMER, DISCLAIMER_HI)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
});
