import React, { useRef, useState } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { ArrowRight } from 'lucide-react-native';
import { AppText, Button, FadeInView, PageDots, Screen } from '@/components/common';
import { OnboardingChart, OnboardingPlan, OnboardingScan } from '@/images';
import { ROUTES } from '@/navigation/routes';
import type { AuthScreenProps } from '@/navigation/types';
import { useAppDispatch } from '@/redux/hooks';
import { setOnboarded } from '@/redux/slices/authSlice';
import { colors, SCREEN_PADDING, spacing } from '@/utils/theme';

const SLIDES = [
  {
    key: 'vastu',
    art: <OnboardingPlan />,
    title: 'Vastu for your real floor plan',
    body: 'Upload a DXF, PDF or a photo of your plan. Get zones, a score, defects and remedies — no demolition first.',
  },
  {
    key: 'astro',
    art: <OnboardingChart />,
    title: 'Kundali & Prashna, explained',
    body: 'Birth charts, dasha and answers to your questions — with the reasoning behind every prediction.',
  },
  {
    key: 'scan',
    art: <OnboardingScan />,
    title: 'Palm & face readings',
    body: 'Guided scans read on your phone. Photos stay private unless you choose to save them.',
  },
];

export function OnboardingScreen({ navigation }: AuthScreenProps<typeof ROUTES.ONBOARDING>) {
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const list = useRef<FlatList>(null);
  const last = index === SLIDES.length - 1;

  const finish = () => {
    dispatch(setOnboarded());
    navigation.replace(ROUTES.LOGIN);
  };
  const next = () => (last ? finish() : list.current?.scrollToIndex({ index: index + 1, animated: true }));
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) =>
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));

  return (
    <Screen
      scroll={false}
      padded={false}
      safeTop
      footer={
        <View style={styles.footer}>
          <PageDots count={SLIDES.length} index={index} />
          <Button title={last ? 'Get started' : 'Next'} iconRight={ArrowRight} onPress={next} fullWidth={false} />
        </View>
      }
    >
      <Pressable onPress={finish} style={styles.skip} hitSlop={12} accessibilityRole="button">
        <AppText variant="small" weight="700" color={colors.textMuted}>
          Skip
        </AppText>
      </Pressable>
      <FlatList
        ref={list}
        data={SLIDES}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScroll}
        keyExtractor={s => s.key}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <FadeInView>{item.art}</FadeInView>
            <View style={styles.text}>
              <AppText variant="h1" align="center">
                {item.title}
              </AppText>
              <AppText variant="body" color={colors.textSecondary} align="center">
                {item.body}
              </AppText>
            </View>
          </View>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  skip: { alignSelf: 'flex-end', paddingHorizontal: SCREEN_PADDING, paddingVertical: spacing.sm },
  slide: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xxxl, paddingHorizontal: SCREEN_PADDING },
  text: { gap: spacing.md },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
