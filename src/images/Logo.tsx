import React from 'react';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

/** VastuJyoti mark: a flame (jyoti) inside a compass square (vastu). */
export function Logo({ size = 72 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="flame" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFD27A" />
          <Stop offset="1" stopColor="#EE7A2B" />
        </LinearGradient>
      </Defs>
      <Circle cx={50} cy={50} r={48} fill="#251A55" />
      <Path d="M50 14 L86 50 L50 86 L14 50 Z" fill="none" stroke="#D4A537" strokeWidth={3} />
      <Path d="M50 22 L78 50 L50 78 L22 50 Z" fill="none" stroke="#D4A537" strokeOpacity={0.45} strokeWidth={1.5} />
      <Path
        d="M50 30 C 60 42, 62 52, 56 60 C 53 64, 47 64, 44 60 C 38 52, 41 44, 46 40 C 46 46, 49 49, 51 49 C 52 42, 50 36, 50 30 Z"
        fill="url(#flame)"
      />
      <Path d="M40 66 H60" stroke="#D4A537" strokeWidth={3} strokeLinecap="round" />
    </Svg>
  );
}
