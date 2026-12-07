import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { FadeInView, HeroHeader, InfoNote, Screen, SectionHeader } from '@/components/common';
import { ModuleCard } from '@/components/home';
import { Mandala } from '@/images';
import { APP_MODULES, DISCLAIMER } from '@/utils/modules';
import { spacing } from '@/utils/theme';

/** All five modules. */
export function ExploreScreen() {
  const navigation = useNavigation();
  return (
    <Screen
      inTabs
      header={
        <HeroHeader
          back={false}
          eyebrow="पाँच शास्त्र, एक ऐप"
          title="Explore"
          subtitle="Five traditional sciences, read with care."
          art={<Mandala size={200} />}
        />
      }
    >
      <SectionHeader title="Modules" subtitle="Each module has free readings to start" />
      <View style={styles.list}>
        {APP_MODULES.map((m, i) => (
          <FadeInView key={m.key} index={i}>
            <ModuleCard module={m} layout="row" onPress={() => navigation.navigate(m.route)} />
          </FadeInView>
        ))}
      </View>
      <InfoNote text={DISCLAIMER} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md, marginTop: -spacing.md },
});
