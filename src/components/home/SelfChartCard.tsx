import React from 'react';
import { Sparkles, UserRoundPlus, UserRoundSearch } from 'lucide-react-native';
import { Card, ListItem, Skeleton } from '@/components/common';
import type { Kundali } from '@/services/api/modules/astrology';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { dashaLine, SelfState, selfCardTitle } from '@/utils/selfChart';
import { moduleColors, radius } from '@/utils/theme';

const C = moduleColors.astrology;

interface SelfChartCardProps {
  state: SelfState;
  kundali?: Kundali;
  loading: boolean;
  lang: KundaliLang;
  onOpen: (profileId: string) => void;
  onChoose: () => void;
  onAdd: () => void;
}

/** Home: one row with the user's running dasha, or a prompt to choose or add their chart. */
export function SelfChartCard({
  state,
  kundali,
  loading,
  lang,
  onOpen,
  onChoose,
  onAdd,
}: SelfChartCardProps) {
  if (state.kind === 'self') {
    if (loading && !kundali) return <Skeleton height={64} radius={radius.lg} />;
    const line = kundali && dashaLine(kundali, lang);
    return (
      <Card>
        <ListItem
          icon={Sparkles}
          iconColor={C.main}
          iconBackground={C.light}
          title={line ? line.chain : selfCardTitle(lang)}
          subtitle={
            line ? `${selfCardTitle(lang)} · ${line.until}` : state.profile.name
          }
          onPress={() => onOpen(state.profile.id)}
        />
      </Card>
    );
  }
  const choose = state.kind === 'choose';
  return (
    <Card>
      <ListItem
        icon={choose ? UserRoundSearch : UserRoundPlus}
        iconColor={C.main}
        iconBackground={C.light}
        title={
          choose
            ? bi(lang, 'Which chart is yours?', 'आपकी कुंडली कौन-सी है?')
            : bi(lang, 'Add your birth details', 'अपना जन्म विवरण जोड़ें')
        }
        subtitle={bi(
          lang,
          'See your running dasha here every day',
          'अपनी चल रही दशा यहाँ रोज़ देखें',
        )}
        onPress={choose ? onChoose : onAdd}
      />
    </Card>
  );
}
