import React from 'react';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

interface MandalaProps {
  size?: number;
  color?: string;
  /** Petal count of the outer ring. */
  petals?: number;
  opacity?: number;
}

/** Decorative lotus-mandala used in heroes, splash and empty states. */
export function Mandala({ size = 180, color = '#FFFFFF', petals = 16, opacity = 0.18 }: MandalaProps) {
  const c = 100;
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" opacity={opacity}>
      <G fill="none" stroke={color} strokeWidth={1.4}>
        <Circle cx={c} cy={c} r={96} />
        <Circle cx={c} cy={c} r={74} />
        <Circle cx={c} cy={c} r={30} />
        {Array.from({ length: petals }).map((_, i) => (
          <Ellipse
            key={`o${i}`}
            cx={c}
            cy={c - 52}
            rx={11}
            ry={22}
            transform={`rotate(${(360 / petals) * i} ${c} ${c})`}
          />
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <Path
            key={`i${i}`}
            d={`M${c} ${c - 30} Q ${c + 9} ${c - 14} ${c} ${c} Q ${c - 9} ${c - 14} ${c} ${c - 30} Z`}
            transform={`rotate(${45 * i} ${c} ${c})`}
          />
        ))}
      </G>
      <Circle cx={c} cy={c} r={5} fill={color} />
    </Svg>
  );
}
