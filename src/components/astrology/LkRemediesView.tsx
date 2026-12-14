import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  InfoNote,
  QueryView,
  SectionHeader,
  SkeletonReport,
} from '@/components/common';
import type { LkRemedyTracker } from '@/hooks/useLkRemedyTracker';
import type { LalKitabRemediesQuery } from '@/hooks/useLalKitabRemedies';
import type {
  LkNote,
  LkRemedies,
  LkRemedyPick,
} from '@/services/api/modules/astrology';
import { grahaName } from '@/utils/kpPromises';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import {
  housesLabel,
  lkSteps,
  lkText,
  LkSection,
  noteText,
  planetList,
} from '@/utils/lalKitab';
import { trackerStatus } from '@/utils/lkRemedyTracker';
import { spacing } from '@/utils/theme';
import { LkLinesCard } from './LkLinesCard';
import { LkRemedyCard } from './LkRemedyCard';
import { LkTrackerCard } from './LkTrackerCard';

interface LkRemediesViewProps {
  query: LalKitabRemediesQuery;
  section: LkSection;
  lang: KundaliLang;
  tracker: LkRemedyTracker;
}

/** Lal Kitab remedies (P3): what to do in order, with the tracker, don'ts, or the family debts. */
export function LkRemediesView({
  query,
  section,
  lang,
  tracker,
}: LkRemediesViewProps) {
  return (
    <QueryView query={query} skeleton={<SkeletonReport />}>
      {r => (
        <View style={styles.gap}>
          {section === 'remedies' ? (
            <Remedies r={r} lang={lang} tracker={tracker} />
          ) : (
            <RinPitri r={r} lang={lang} />
          )}
        </View>
      )}
    </QueryView>
  );
}

const lines = (notes: LkNote[], lang: KundaliLang) =>
  notes.map(n => noteText(n, lang));

/** Start button for a remedy card: one tracked remedy at a time. */
export function remedyAction(
  tracker: LkRemedyTracker,
  lang: KundaliLang,
  today: Date,
) {
  const t = tracker.tracked;
  const busy = !!t && trackerStatus(t, today) !== 'complete';
  return (p: LkRemedyPick) => ({
    label:
      t?.code === p.code && busy
        ? bi(lang, 'In progress', 'चल रहा है')
        : busy
        ? bi(lang, 'One remedy at a time', 'एक बार में एक उपाय')
        : bi(
            lang,
            `Start ${p.days}-day remedy`,
            `${p.days} दिन का उपाय शुरू करें`,
          ),
    onPress: () => tracker.start(p),
    disabled: busy,
  });
}

function Remedies({
  r,
  lang,
  tracker,
}: {
  r: LkRemedies;
  lang: KundaliLang;
  tracker: LkRemedyTracker;
}) {
  const today = new Date();
  const t = tracker.tracked;
  const action = remedyAction(tracker, lang, today);
  const none = bi(lang, 'None for this chart', 'इस टेवे के लिए नहीं');
  return (
    <>
      {t && (
        <LkTrackerCard
          tracked={t}
          today={today}
          lang={lang}
          onMark={tracker.markToday}
          onRestart={tracker.restart}
          onStop={tracker.stop}
        />
      )}
      <LkLinesCard
        title={bi(lang, 'How to do a remedy', 'उपाय कैसे करें')}
        lines={lines(r.rules, lang)}
        empty=""
      />
      {r.notes.map(n => (
        <InfoNote key={n.code} text={noteText(n, lang)} />
      ))}

      {r.active.length > 0 && (
        <SectionHeader
          title={bi(lang, 'Remedies for you, in order', 'आपके उपाय, क्रम से')}
          subtitle={bi(lang, 'Start with the first', 'पहले वाले से शुरू करें')}
        />
      )}
      {r.active.map((p, i) => (
        <LkRemedyCard
          key={p.code}
          pick={p}
          lang={lang}
          order={i + 1}
          action={action(p)}
        />
      ))}
      {r.more.length > 0 && (
        <SectionHeader title={bi(lang, 'After these', 'इनके बाद')} />
      )}
      {r.more.map((p, i) => (
        <LkRemedyCard
          key={p.code}
          pick={p}
          lang={lang}
          order={r.active.length + i + 1}
          action={action(p)}
        />
      ))}
      {r.combos.length > 0 && (
        <SectionHeader
          title={bi(lang, 'Planets together', 'साथ बैठे ग्रह')}
          subtitle={bi(
            lang,
            'Remedies for planets sharing a house',
            'एक घर में बैठे ग्रहों के उपाय',
          )}
        />
      )}
      {r.combos.map(p => (
        <LkRemedyCard key={p.code} pick={p} lang={lang} action={action(p)} />
      ))}
      {r.quick.length > 0 && (
        <SectionHeader
          title={bi(lang, 'Quick help', 'तुरंत मदद')}
          subtitle={bi(
            lang,
            'Effect in hours; use when the signs show',
            'असर घंटों में; निशानी दिखे तब',
          )}
        />
      )}
      {r.quick.map(p => (
        <LkRemedyCard key={p.code} pick={p} lang={lang} />
      ))}

      <LkLinesCard
        title={bi(lang, "Don'ts", 'क्या न करें')}
        subtitle={bi(
          lang,
          'These come before any remedy',
          'ये हर उपाय से पहले',
        )}
        lines={lines(r.donts, lang)}
        empty={none}
      />
      <LkLinesCard
        title={bi(lang, 'At the wedding', 'विवाह के समय')}
        lines={lines(r.marriage, lang)}
        empty={none}
      />
      <LkLinesCard
        title={bi(lang, 'Good for everyone', 'सबके लिए')}
        lines={lkSteps(r.forEveryone, lang)}
        empty={none}
      />
      {r.omitted > 0 && (
        <InfoNote
          text={bi(
            lang,
            `${r.omitted} remedy line(s) from the books are left out for safety and respect, such as those using animals or cremation grounds.`,
            `किताबों की ${r.omitted} पंक्ति(याँ) सुरक्षा और सम्मान के लिए छोड़ी गई हैं, जैसे पशुओं या श्मशान से जुड़े उपाय।`,
          )}
        />
      )}
    </>
  );
}

function RinPitri({ r, lang }: { r: LkRemedies; lang: KundaliLang }) {
  return (
    <>
      <InfoNote
        text={bi(
          lang,
          'A family debt is paid by the whole blood family together: everyone gives an equal share, on one day. Someone who cannot pay may be covered by you.',
          'पितृ ऋण पूरा खून का परिवार मिलकर चुकाता है: सब बराबर हिस्सा, एक ही दिन। जो न दे सके, उसका हिस्सा आप दे सकते हैं।',
        )}
      />
      {r.rinPitri.length === 0 && (
        <LkLinesCard
          title={bi(lang, 'Family debts', 'पितृ ऋण')}
          lines={[]}
          empty={bi(
            lang,
            'No family debt shows in this chart.',
            'इस टेवे में कोई पितृ ऋण नहीं दिखता।',
          )}
        />
      )}
      {r.rinPitri.map(d => (
        <LkLinesCard
          key={`${d.planet}-${d.house}`}
          title={`${lkText(d.debt, lang)} · ${grahaName(d.planet, lang)}`}
          subtitle={bi(
            lang,
            `${planetList(d.by, lang)} in ${housesLabel(d.house, lang)} · ${
              d.source
            }`,
            `${planetList(d.by, lang)} ${housesLabel(d.house, lang)} में · ${
              d.source
            }`,
          )}
          lines={lkSteps(d.steps, lang)}
          empty=""
        />
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
});
