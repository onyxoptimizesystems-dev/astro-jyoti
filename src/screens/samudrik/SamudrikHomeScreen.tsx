import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Glasses, ScanFace, Smartphone, SunMedium } from 'lucide-react-native';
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
import { useGetSamudrikReportsQuery } from '@/services/api/modules/samudrik';
import { formatDate } from '@/utils/format';
import { moduleColors, spacing } from '@/utils/theme';

const C = moduleColors.samudrik;

const TIPS = [
  { icon: SunMedium, title: 'Face the light', subtitle: 'Even daylight, no strong shadows' },
  { icon: Glasses, title: 'Remove glasses', subtitle: 'Tie back hair from your forehead' },
  { icon: Smartphone, title: 'Hold at eye level', subtitle: 'About an arm’s length away' },
] as const;

export function SamudrikHomeScreen() {
  const navigation = useNavigation();
  const reports = useGetSamudrikReportsQuery();

  return (
    <Screen
      header={
        <HeroHeader
          eyebrow="सामुद्रिक शास्त्र"
          title="Face reading"
          subtitle="A guided scan measures your features on the phone."
          from={C.dark}
          to={C.main}
          art={<Mandala size={200} />}
        >
          <View style={styles.cta}>
            <Button title="Start face scan" icon={ScanFace} variant="accent" onPress={() => navigation.navigate(ROUTES.SAMUDRIK_SCAN)} />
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
                    icon={ScanFace}
                    iconColor={C.main}
                    iconBackground={C.light}
                    title={`${r.faceShape ?? 'Face'} face`}
                    subtitle={formatDate(r.createdAt)}
                    onPress={() => navigation.navigate(ROUTES.SAMUDRIK_REPORT, { reportId: r.id })}
                  />
                </View>
              ))}
            </Card>
          </FadeInView>
        )}
      </QueryView>

      <InfoNote tone="success" text="Your face is measured on the phone. Only the measurements are sent — photos are never stored unless you choose to." />
    </Screen>
  );
}

const styles = StyleSheet.create({ cta: { marginTop: spacing.md } });
