import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Animated, { Easing, FadeInDown } from 'react-native-reanimated';
import { motion } from '@/utils/theme';

interface FadeInViewProps {
  /** Position in a list — each item starts a little later (stagger). */
  index?: number;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

/** Content slides up and fades in on mount; lists cascade item by item. */
export function FadeInView({ index = 0, style, children }: FadeInViewProps) {
  return (
    <Animated.View
      style={style}
      entering={FadeInDown.delay(Math.min(index, 8) * motion.stagger)
        .duration(motion.normal)
        .easing(Easing.out(Easing.cubic))}
    >
      {children}
    </Animated.View>
  );
}
