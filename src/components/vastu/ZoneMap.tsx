import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  G,
  Line,
  Path,
  Polygon,
  Rect,
  Text as SvgText,
} from 'react-native-svg';
import type { PlanModel, Point, ScoreBand } from '@/services/api/modules/vastu';
import { bandColors, colors, moduleColors, radius } from '@/utils/theme';
import { roomIcon } from './RoomPicker';

interface ZoneMapProps {
  model: PlanModel;
  /** Room id → score band; rooms without a band are drawn neutral. */
  bands?: Record<string, ScoreBand>;
  size?: number;
  /** Room to highlight (e.g. the defect being read). */
  highlightId?: string;
  /** `${roomId}/${itemId}` → Vastu verdict, colours furniture icons. */
  itemTones?: Record<string, 'good' | 'bad' | undefined>;
}

/** Corners of an interior item turned clockwise by `deg` about its centre (plan units, y up). */
function itemCorners(
  r: { x: number; y: number; w: number; h: number },
  deg?: number | null,
): Point[] {
  const a = ((deg ?? 0) * Math.PI) / 180;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  return [
    [-r.w / 2, -r.h / 2],
    [r.w / 2, -r.h / 2],
    [r.w / 2, r.h / 2],
    [-r.w / 2, r.h / 2],
  ].map(([x, y]) => ({
    x: cx + x * Math.cos(a) + y * Math.sin(a),
    y: cy - x * Math.sin(a) + y * Math.cos(a),
  }));
}

const ZONE_LABELS = [
  ['NW', 'N', 'NE'],
  ['W', '', 'E'],
  ['SW', 'S', 'SE'],
];

/**
 * The plan drawn north-up with the 3×3 Vastu zone grid (8 directions +
 * Brahmasthan). Uses the same rotation as the backend geometry engine:
 * rotate the drawing counter-clockwise by northAngleDeg.
 */
export function ZoneMap({
  model,
  bands = {},
  size = 320,
  highlightId,
  itemTones = {},
}: ZoneMapProps) {
  const pad = 26;
  const view = useMemo(() => {
    const t = (model.northAngleDeg * Math.PI) / 180;
    const rot = (p: Point): Point => ({
      x: p.x * Math.cos(t) - p.y * Math.sin(t),
      y: p.x * Math.sin(t) + p.y * Math.cos(t),
    });
    const plot = model.plot.boundary.map(rot);
    const xs = plot.map(p => p.x);
    const ys = plot.map(p => p.y);
    const minX = Math.min(...xs);
    const maxY = Math.max(...ys);
    const w = Math.max(...xs) - minX;
    const h = maxY - Math.min(...ys);
    const s = (size - pad * 2) / Math.max(w, h);
    const ox = pad + (size - pad * 2 - w * s) / 2;
    const oy = pad + (size - pad * 2 - h * s) / 2;
    const toSvg = (p: Point) => {
      const r = rot(p);
      return { x: ox + (r.x - minX) * s, y: oy + (maxY - r.y) * s };
    };
    return { toSvg, box: { x: ox, y: oy, w: w * s, h: h * s } };
  }, [model, size]);

  const pts = (poly: Point[]) =>
    poly
      .map(view.toSvg)
      .map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(' ');
  const centroid = (poly: Point[]) => {
    const p = poly.map(view.toSvg);
    return {
      x: p.reduce((a, b) => a + b.x, 0) / p.length,
      y: p.reduce((a, b) => a + b.y, 0) / p.length,
    };
  };

  const { box } = view;
  const cw = box.w / 3;
  const ch = box.h / 3;
  const green = moduleColors.vastu;

  return (
    <View style={styles.wrap} accessibilityLabel="Vastu zone map of your plan">
      <Svg width={size} height={size}>
        {/* Plot */}
        <Polygon
          points={pts(model.plot.boundary)}
          fill={colors.surface}
          stroke={colors.text}
          strokeWidth={2}
        />

        {/* Rooms */}
        {model.rooms.map(room => {
          const band = bands[room.id];
          const c = band ? bandColors[band] : null;
          const hl = room.id === highlightId;
          const mid = centroid(room.polygon);
          return (
            <G key={room.id}>
              <Polygon
                points={pts(room.polygon)}
                fill={c ? c.light : colors.surfaceMuted}
                stroke={c ? c.main : colors.textMuted}
                strokeWidth={hl ? 3 : 1.2}
              />
              <SvgText
                x={mid.x}
                y={mid.y + 4}
                fontSize={10}
                fontWeight="700"
                fill={c ? c.main : colors.textSecondary}
                textAnchor="middle"
              >
                {room.label ?? room.type}
              </SvgText>
            </G>
          );
        })}

        {/* Furniture inside rooms */}
        {model.rooms.flatMap(room =>
          (room.interior?.items ?? []).map(it => {
            const tone = itemTones[`${room.id}/${it.id}`];
            const r = it.rect;
            return (
              <Polygon
                key={`${room.id}/${it.id}`}
                points={pts(itemCorners(r, it.facingDeg))}
                fill={colors.surface}
                stroke={
                  tone === 'bad'
                    ? colors.danger
                    : tone === 'good'
                    ? colors.success
                    : colors.textMuted
                }
                strokeWidth={1}
              />
            );
          }),
        )}

        {/* Zone grid + Brahmasthan */}
        <G
          stroke={green.main}
          strokeOpacity={0.45}
          strokeDasharray="4 4"
          strokeWidth={1}
        >
          <Line x1={box.x + cw} y1={box.y} x2={box.x + cw} y2={box.y + box.h} />
          <Line
            x1={box.x + 2 * cw}
            y1={box.y}
            x2={box.x + 2 * cw}
            y2={box.y + box.h}
          />
          <Line x1={box.x} y1={box.y + ch} x2={box.x + box.w} y2={box.y + ch} />
          <Line
            x1={box.x}
            y1={box.y + 2 * ch}
            x2={box.x + box.w}
            y2={box.y + 2 * ch}
          />
        </G>
        <Rect
          x={box.x + cw}
          y={box.y + ch}
          width={cw}
          height={ch}
          fill={colors.gold}
          opacity={0.12}
        />
        {ZONE_LABELS.flatMap((row, r) =>
          row.map((label, c) =>
            label ? (
              <SvgText
                key={label}
                x={box.x + c * cw + 4}
                y={box.y + r * ch + 11}
                fontSize={8}
                fontWeight="700"
                fill={green.dark}
                opacity={0.7}
              >
                {label}
              </SvgText>
            ) : null,
          ),
        )}

        {/* Fixtures */}
        {model.fixtures.map(f => {
          const p = view.toSvg(f.point);
          return (
            <Circle
              key={f.id}
              cx={p.x}
              cy={p.y}
              r={4}
              fill={colors.primary}
              opacity={0.7}
            />
          );
        })}

        {/* Main entrance */}
        {model.entrance &&
          (() => {
            const p = view.toSvg(model.entrance.point);
            return (
              <G>
                <Circle cx={p.x} cy={p.y} r={8} fill={colors.accent} />
                <Path
                  d={`M${p.x - 3} ${p.y} h6 M${p.x} ${p.y - 3} v6`}
                  stroke={colors.textOnDark}
                  strokeWidth={1.6}
                />
              </G>
            );
          })()}

        {/* North arrow */}
        <G>
          <Path d={`M${size - 16} 6 l6 13 h-12 z`} fill={colors.text} />
          <SvgText
            x={size - 16}
            y={30}
            fontSize={10}
            fontWeight="800"
            fill={colors.text}
            textAnchor="middle"
          >
            N
          </SvgText>
        </G>
      </Svg>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {model.rooms.flatMap(room =>
          (room.interior?.items ?? []).map(it => {
            const r = it.rect;
            const corners = [
              { x: r.x, y: r.y },
              { x: r.x + r.w, y: r.y + r.h },
            ].map(view.toSvg);
            const w = Math.abs(corners[1].x - corners[0].x);
            const h = Math.abs(corners[1].y - corners[0].y);
            const c = {
              x: (corners[0].x + corners[1].x) / 2,
              y: (corners[0].y + corners[1].y) / 2,
            };
            const iconSize = Math.max(8, Math.min(Math.min(w, h) * 0.8, 14));
            const tone = itemTones[`${room.id}/${it.id}`];
            const Icon = roomIcon(it.type);
            // Map is drawn north-up, so the item turns by its angle minus north's.
            const turnDeg = (it.facingDeg ?? 0) - model.northAngleDeg;
            return (
              <View
                key={`${room.id}/${it.id}`}
                style={[
                  styles.icon,
                  {
                    left: c.x - iconSize / 2,
                    top: c.y - iconSize / 2,
                    transform: [{ rotate: `${turnDeg}deg` }],
                  },
                ]}
              >
                <Icon
                  size={iconSize}
                  color={
                    tone === 'bad'
                      ? colors.danger
                      : tone === 'good'
                      ? colors.success
                      : colors.textSecondary
                  }
                />
              </View>
            );
          }),
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  icon: { position: 'absolute' },
  wrap: {
    alignSelf: 'center',
    borderRadius: radius.lg,
    backgroundColor: colors.background,
  },
});
