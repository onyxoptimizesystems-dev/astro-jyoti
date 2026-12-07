import React from 'react';
import { View } from 'react-native';
import { LucideIcon } from 'lucide-react-native';
import { Card, Divider, ListItem, SectionHeader } from '@/components/common';

interface ScanIntroProps {
  color: string;
  light: string;
  tips: readonly { icon: LucideIcon; title: string; subtitle: string }[];
}

/** "Before you scan" checklist shared by face and palm modules. */
export function ScanIntro({ color, light, tips }: ScanIntroProps) {
  return (
    <Card>
      <SectionHeader title="Before you scan" />
      {tips.map((t, i) => (
        <View key={t.title}>
          {i > 0 && <Divider inset={50} />}
          <ListItem icon={t.icon} iconColor={color} iconBackground={light} title={t.title} subtitle={t.subtitle} />
        </View>
      ))}
    </Card>
  );
}
