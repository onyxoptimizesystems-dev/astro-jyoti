import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Hand, HandMetal, Lamp, Ruler } from 'lucide-react-native';
import {
  Button,
  Card,
  Divider,
  FadeInView,
  HeroHeader,
  InfoNote,
  ListItem,
  QueryView,
  Screen,
  SectionHeader,
  SkeletonList,
} from '@/components/common';
import { ScanIntro } from '@/components/scan';
import { Mandala } from '@/images';
import { ROUTES } from '@/navigation/routes';
import { useGetPalmReportsQuery } from '@/services/api/modules/hastRekha';
import { capitalize, formatDate } from '@/utils/format';
import { moduleColors, spacing } from '@/utils/theme';

const C = moduleColors.hastRekha;

const TIPS = [
  { icon: Lamp, title: 'Bright, even light', subtitle: 'Lines show best without shadows' },
  { icon: HandMetal, title: 'Palm flat, fingers apart', subtitle: 'Hold the phone parallel to your palm' },
  { icon: Ruler, title: 'Fill the outline', subtitle: 'Whole palm and fingers inside the frame' },
] as const;

export function PalmHomeScreen() {
  const navigation = useNavigation();
  const reports = useGetPalmReportsQuery();

  return (
    <Screen
      header={
        <HeroHeader
          eyebrow="हस्त रेखा"
          title="Palm reading"
          subtitle="Life, brain, heart and fate lines — read from a guided scan."
          from={C.dark}
          to={C.main}
          art={<Mandala size={200} />}
        >
          <View style={styles.cta}>
            <Button title="Scan my palms" icon={Hand} variant="accent" onPress={() => navigation.navigate(ROUTES.PALM_SCAN)} />
          </View>
        </HeroHeader>
      }
    >
      <FadeInView>
        <ScanIntro color={C.main} light={C.light} tips={TIPS} />
      </FadeInView>

      <QueryView query={reports} skeleton={<SkeletonList count={1} />} isEmpty={d => d.length === 0} empty={<></>}>
        {items => (
          <FadeInView index={1}>
            <SectionHeader title="Previous readings" />
            <Card>
              {items.map((r, i) => (
                <View key={r.id}>
                  {i > 0 && <Divider inset={50} />}
                  <ListItem
                    icon={Hand}
                    iconColor={C.main}
                    iconBackground={C.light}
                    title={`${capitalize(r.hand)} hand`}
                    subtitle={`${r.handType ?? ''} · ${formatDate(r.createdAt)}`}
                    onPress={() => navigation.navigate(ROUTES.PALM_REPORT, { reportId: r.id })}
                  />
                </View>
              ))}
            </Card>
          </FadeInView>
        )}
      </QueryView>

      <InfoNote text="After the scan you can check and correct the detected lines before the reading is made." />
    </Screen>
  );
}

const styles = StyleSheet.create({ cta: { marginTop: spacing.md } });
