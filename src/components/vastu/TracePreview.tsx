import React, { useState } from 'react';
import { Image, LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Circle, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import type { Point, TraceSetup } from '@/services/api/modules/vastu';
import { polygonCenter } from '@/utils/trace';
import { colors, radius } from '@/utils/theme';

interface TracePreviewProps {
  setup: Pick<TraceSetup, 'imageUrl' | 'rectifiedSize' | 'plotRect'>;
  /** Rooms / fixtures / door in pixels of the corrected image. */
  rooms?: { id: string; label?: string | null; type: string; polygon: Point[] }[];
  fixtures?: { id: string; point: Point }[];
  entrance?: Point | null;
  color?: string;
}

/** The straightened photo with the plot outline and the traced / suggested rooms on top. */
export function TracePreview({ setup, rooms = [], fixtures = [], entrance, color = colors.primary }: TracePreviewProps) {
  const [width, setWidth] = useState(0);
  const { width: iw, height: ih } = setup.rectifiedSize;
  const k = width / iw;
  const pts = (poly: Point[]) => poly.map(p => `${p.x * k},${p.y * k}`).join(' ');
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  return (
    <View onLayout={onLayout} style={[styles.frame, { aspectRatio: iw / ih }]}>
      <Image source={{ uri: setup.imageUrl }} style={StyleSheet.absoluteFill} resizeMode="stretch" />
      {width > 0 && (
        <Svg width={width} height={ih * k} style={StyleSheet.absoluteFill}>
          <Rect
            x={setup.plotRect.x * k}
            y={setup.plotRect.y * k}
            width={setup.plotRect.width * k}
            height={setup.plotRect.height * k}
            fill="none"
            stroke={color}
            strokeWidth={2}
            strokeDasharray="6 4"
          />
          {rooms.map(r => {
            const c = polygonCenter(r.polygon);
            return (
              <React.Fragment key={r.id}>
                <Polygon points={pts(r.polygon)} fill={color} fillOpacity={0.12} stroke={color} strokeWidth={1.5} />
                <SvgText x={c.x * k} y={c.y * k} fontSize={10} fontWeight="600" fill={colors.text} textAnchor="middle">
                  {r.label ?? r.type}
                </SvgText>
              </React.Fragment>
            );
          })}
          {fixtures.map(f => (
            <Circle key={f.id} cx={f.point.x * k} cy={f.point.y * k} r={5} fill={colors.accent} />
          ))}
          {entrance && <Circle cx={entrance.x * k} cy={entrance.y * k} r={7} fill={colors.success} stroke={colors.surface} strokeWidth={2} />}
        </Svg>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.surfaceMuted,
  },
});
