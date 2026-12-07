import React, { useMemo, useRef } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  G,
  Line,
  Path,
  Polygon,
  Rect,
  Text as SvgText,
} from 'react-native-svg';
import type { Point } from '@/services/api/modules/vastu';
import { colors, radius } from '@/utils/theme';
import { roomIcon } from './RoomPicker';
import {
  clampRoom,
  EditorMode,
  EditorPlan,
  EditorRoom,
  footprint,
  nearestOnBoundary,
  planStep,
  sideDirections,
  snapTo,
  zoneGrid,
} from '@/utils/planEditor';

interface PlanCanvasProps {
  plan: EditorPlan;
  mode: EditorMode;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onChangeRoom: (room: EditorRoom) => void;
  onPlaceDoor: (point: Point) => void;
  size: number;
  color: string;
  /** Outline colour per box id (room interiors: Vastu verdict). */
  tones?: Record<string, 'good' | 'bad' | undefined>;
  /** Name of the centre zone ("Brahm" for a floor, "Centre" for a room). */
  centreLabel?: string;
  accessibilityLabel?: string;
  /** No dragging or tapping (report). */
  readOnly?: boolean;
}

const MARGIN = 30;
const HANDLE = 22;
/** Rotate handle distance above an item's front edge (px). */
const ROTATE_OFFSET = 18;

const rad = (deg: number) => (deg * Math.PI) / 180;
/** Turn a vector (plan units, y up) clockwise by `deg`. */
const turn = (x: number, y: number, deg: number) => {
  const a = rad(deg);
  return {
    x: x * Math.cos(a) + y * Math.sin(a),
    y: -x * Math.sin(a) + y * Math.cos(a),
  };
};
/** Angle 0–359 clockwise from up, snapped to 5° with a pull towards the 8 directions. */
const snapAngle = (deg: number) => {
  const d = ((deg % 360) + 360) % 360;
  const to45 = Math.round(d / 45) * 45;
  return (Math.abs(d - to45) <= 4 ? to45 : Math.round(d / 5) * 5) % 360;
};

type Drag = {
  kind: 'move' | 'resize' | 'rotate';
  orig: EditorRoom;
  x0: number;
  y0: number;
} | null;

/**
 * The drawing board: plot outline on a grid, rooms you drag and resize
 * (corner handle), the main door, and each side labelled with the compass
 * direction it faces for the chosen north.
 */
export function PlanCanvas({
  plan,
  mode,
  selectedId,
  onSelect,
  onChangeRoom,
  onPlaceDoor,
  size,
  color,
  tones,
  centreLabel = 'Brahm',
  accessibilityLabel = 'Floor plan drawing board',
  readOnly = false,
}: PlanCanvasProps) {
  const k = (size - MARGIN * 2) / Math.max(plan.width, plan.depth);
  const ox = MARGIN + (size - MARGIN * 2 - plan.width * k) / 2;
  const oy = MARGIN + (size - MARGIN * 2 - plan.depth * k) / 2;
  const sx = (x: number) => ox + x * k;
  const sy = (y: number) => oy + (plan.depth - y) * k;

  // PanResponder is created once; it reads the latest props from this ref.
  const live = useRef({
    plan,
    mode,
    selectedId,
    k,
    ox,
    oy,
    onSelect,
    onChangeRoom,
    onPlaceDoor,
  });
  live.current = {
    plan,
    mode,
    selectedId,
    k,
    ox,
    oy,
    onSelect,
    onChangeRoom,
    onPlaceDoor,
  };
  const drag = useRef<Drag>(null);

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: e => {
          const L = live.current;
          const { locationX, locationY } = e.nativeEvent;
          const p = {
            x: (locationX - L.ox) / L.k,
            y: L.plan.depth - (locationY - L.oy) / L.k,
          };
          drag.current = null;

          if (L.mode === 'door') {
            const st = planStep(L.plan);
            const snapped = {
              x: Math.min(snapTo(p.x, st), L.plan.width),
              y: Math.min(snapTo(p.y, st), L.plan.depth),
            };
            L.onPlaceDoor(
              nearestOnBoundary(snapped, L.plan.width, L.plan.depth),
            );
            return;
          }
          if (L.mode !== 'rooms') return;

          const sel = L.plan.rooms.find(r => r.id === L.selectedId);
          const start = { x0: locationX, y0: locationY };
          // Screen point of a spot given relative to an item's centre (plan units, y up, unturned).
          const onItem = (r: EditorRoom, lx: number, ly: number) => {
            const deg = L.plan.grid ? r.facingDeg ?? 0 : 0;
            const v = turn(lx, ly, deg);
            return {
              x: L.ox + (r.x + r.w / 2 + v.x) * L.k,
              y: L.oy + (L.plan.depth - (r.y + r.h / 2 + v.y)) * L.k,
            };
          };
          if (sel) {
            const near = (q: { x: number; y: number }) =>
              Math.abs(locationX - q.x) < HANDLE &&
              Math.abs(locationY - q.y) < HANDLE;
            if (
              L.plan.grid &&
              near(onItem(sel, 0, sel.h / 2 + ROTATE_OFFSET / L.k))
            ) {
              drag.current = { kind: 'rotate', orig: sel, ...start };
              return;
            }
            if (near(onItem(sel, sel.w / 2, -sel.h / 2))) {
              drag.current = { kind: 'resize', orig: sel, ...start };
              return;
            }
          }
          // Topmost (last drawn) box under the finger, in its own turned frame; prefer the selected one.
          const hit = (r: EditorRoom) => {
            const deg = L.plan.grid ? r.facingDeg ?? 0 : 0;
            const l = turn(p.x - (r.x + r.w / 2), p.y - (r.y + r.h / 2), -deg);
            return Math.abs(l.x) <= r.w / 2 && Math.abs(l.y) <= r.h / 2;
          };
          const target =
            sel && hit(sel) ? sel : [...L.plan.rooms].reverse().find(hit);
          if (target) {
            L.onSelect(target.id);
            drag.current = { kind: 'move', orig: target, ...start };
          } else {
            L.onSelect(null);
          }
        },
        onPanResponderMove: (_e, g) => {
          const L = live.current;
          const d = drag.current;
          if (!d) return;
          const dx = g.dx / L.k;
          const dy = -g.dy / L.k;
          const o = d.orig;
          const st = planStep(L.plan);
          if (d.kind === 'rotate') {
            // Angle of the finger around the item's centre, clockwise from up.
            const cx = L.ox + (o.x + o.w / 2) * L.k;
            const cy = L.oy + (L.plan.depth - (o.y + o.h / 2)) * L.k;
            const fx = d.x0 + g.dx - cx;
            const fy = d.y0 + g.dy - cy;
            const deg = snapAngle((Math.atan2(fx, -fy) * 180) / Math.PI);
            L.onChangeRoom(clampRoom({ ...o, facingDeg: deg }, L.plan));
          } else if (d.kind === 'move') {
            L.onChangeRoom(
              clampRoom(
                { ...o, x: snapTo(o.x + dx, st), y: snapTo(o.y + dy, st) },
                L.plan,
              ),
            );
          } else if (L.plan.grid) {
            // Resize in the item's own (turned) frame; the opposite corner stays put.
            const deg = o.facingDeg ?? 0;
            const l = turn(dx, dy, -deg);
            const w = Math.max(snapTo(o.w + l.x, st), st);
            const h = Math.max(snapTo(o.h - l.y, st), st);
            const shift = turn((w - o.w) / 2, -(h - o.h) / 2, deg);
            const cx = o.x + o.w / 2 + shift.x;
            const cy = o.y + o.h / 2 + shift.y;
            L.onChangeRoom(
              clampRoom({ ...o, w, h, x: cx - w / 2, y: cy - h / 2 }, L.plan),
            );
          } else {
            // Bottom-right handle: the top-left corner stays put.
            const top = o.y + o.h;
            const w = Math.min(snapTo(o.w + dx, st), L.plan.width - o.x);
            const bottom = Math.max(
              0,
              Math.min(snapTo(o.y + dy, st), top - st),
            );
            L.onChangeRoom(
              clampRoom({ ...o, w, y: bottom, h: top - bottom }, L.plan),
            );
          }
        },
        onPanResponderRelease: () => {
          drag.current = null;
        },
      }),
    [],
  );

  const sides = sideDirections(plan.northAngleDeg);
  const zones = zoneGrid(plan);
  const pts = (poly: Point[]) =>
    poly.map(p => `${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');
  // Icons: every box in a room interior; every furniture item on a floor plan.
  const toneColour = (t?: 'good' | 'bad') =>
    t === 'good'
      ? colors.success
      : t === 'bad'
      ? colors.danger
      : colors.textSecondary;
  const icons: {
    key: string;
    type: string;
    x: number;
    y: number;
    size: number;
    color: string;
    deg: number;
  }[] = [];
  if (plan.grid) {
    for (const r of plan.rooms) {
      const w = r.w * k;
      const h = r.h * k;
      const iconSize = Math.max(10, Math.min(Math.min(w, h) * 0.5, 26));
      const withLabel = footprint(r).h * k >= 40;
      icons.push({
        key: r.id,
        type: r.type,
        x: sx(r.x) + w / 2,
        y: sy(r.y + r.h) + h / 2 - (withLabel ? 5 : 0),
        size: iconSize,
        color: r.id === selectedId ? color : toneColour(tones?.[r.id]),
        deg: r.facingDeg ?? 0,
      });
    }
  } else {
    for (const r of plan.rooms) {
      for (const it of r.interior ?? []) {
        const w = it.rect.w * k;
        const h = it.rect.h * k;
        icons.push({
          key: `${r.id}/${it.id}`,
          type: it.type,
          x: sx(it.rect.x) + w / 2,
          y: sy(it.rect.y + it.rect.h) + h / 2,
          size: Math.max(8, Math.min(Math.min(w, h) * 0.8, 16)),
          color: toneColour(tones?.[`${r.id}/${it.id}`]),
          deg: it.facingDeg ?? 0,
        });
      }
    }
  }

  // Interior (fine grid): 1 ft / 0.5 m lines; floor plans: 5 ft / 1 m.
  const gridStep = plan.grid
    ? plan.unit === 'ft'
      ? 1
      : 0.5
    : plan.unit === 'ft'
    ? 5
    : 1;
  const unitMark = plan.unit === 'ft' ? '′' : 'm';
  const num = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1));
  const fmt = (v: number) => `${num(v)}${unitMark}`;
  const plotW = plan.width * k;
  // Interiors put zone names under the items so item names stay readable.
  const labelsUnder = !!plan.grid;
  const zoneLabels = (
    <G>
      {zones.cells.map(c => {
        if (!c.label) return null;
        const label = c.zone === 'Centre' ? centreLabel : c.zone;
        const wPill = label.length * 6.2 + 8;
        const x = sx(c.label.x);
        const y = sy(c.label.y);
        return (
          <G key={c.zone}>
            <Rect
              x={x - wPill / 2}
              y={y - 7}
              width={wPill}
              height={14}
              rx={7}
              fill={colors.surface}
              opacity={0.85}
            />
            <SvgText
              x={x}
              y={y + 3.5}
              fontSize={9}
              fontWeight="800"
              fill={color}
              textAnchor="middle"
            >
              {label}
            </SvgText>
          </G>
        );
      })}
    </G>
  );
  const plotH = plan.depth * k;

  return (
    <View
      style={[styles.board, { width: size, height: size }]}
      {...(readOnly ? {} : responder.panHandlers)}
      accessibilityLabel={accessibilityLabel}
    >
      <Svg width={size} height={size} pointerEvents="none">
        {/* Grid */}
        <G stroke={colors.border} strokeWidth={1}>
          {Array.from(
            { length: Math.floor(plan.width / gridStep) + 1 },
            (_, i) => (
              <Line
                key={`gx${i}`}
                x1={sx(i * gridStep)}
                y1={sy(0)}
                x2={sx(i * gridStep)}
                y2={sy(plan.depth)}
              />
            ),
          )}
          {Array.from(
            { length: Math.floor(plan.depth / gridStep) + 1 },
            (_, i) => (
              <Line
                key={`gy${i}`}
                x1={sx(0)}
                y1={sy(i * gridStep)}
                x2={sx(plan.width)}
                y2={sy(i * gridStep)}
              />
            ),
          )}
        </G>

        <Defs>
          <ClipPath id="plotClip">
            <Rect
              x={ox}
              y={oy}
              width={plan.width * k}
              height={plan.depth * k}
            />
          </ClipPath>
        </Defs>

        {/* Brahmasthan (centre zone) tint */}
        <G clipPath="url(#plotClip)">
          {zones.cells
            .filter(c => c.zone === 'Centre')
            .map(c => (
              <Polygon
                key="centre"
                points={pts(c.polygon)}
                fill={colors.gold}
                opacity={0.14}
              />
            ))}
        </G>

        {/* Plot */}
        <Rect
          x={ox}
          y={oy}
          width={plotW}
          height={plotH}
          fill="none"
          stroke={colors.text}
          strokeWidth={2.5}
        />

        {labelsUnder && zoneLabels}

        {/* Rooms (floor plan) / items (room interior, drawn turned by facingDeg) */}
        {plan.rooms.map(r => {
          const sel = r.id === selectedId && mode === 'rooms';
          const x = sx(r.x);
          const y = sy(r.y + r.h);
          const w = r.w * k;
          const h = r.h * k;
          const small = w < 46 || h < 30;
          const showSize = w >= 62 && h >= 36;
          const tone = tones?.[r.id];
          const toneColor =
            tone === 'good'
              ? colors.success
              : tone === 'bad'
              ? colors.danger
              : colors.textMuted;
          const cx = x + w / 2;
          const cy = y + h / 2;
          const deg = labelsUnder ? r.facingDeg ?? 0 : 0;
          const reach = Math.max(h / 2 - 2, 7);
          const fh = footprint(r).h * k;
          return (
            <G key={r.id}>
              <G transform={deg ? `rotate(${deg} ${cx} ${cy})` : undefined}>
                {labelsUnder && (
                  <Rect
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    fill={colors.surface}
                  />
                )}
                <Rect
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  fill={
                    sel
                      ? `${color}33`
                      : tone === 'bad'
                      ? `${colors.danger}14`
                      : colors.surfaceMuted
                  }
                  stroke={sel ? color : toneColor}
                  strokeWidth={sel ? 2.5 : tone ? 1.8 : 1.2}
                />
                {/* Front of the item (bed head, the way you face…) */}
                {labelsUnder && r.facingDeg != null && (
                  <G>
                    <Line
                      x1={cx}
                      y1={cy - reach * 0.55}
                      x2={cx}
                      y2={cy - reach}
                      stroke={sel ? color : colors.text}
                      strokeWidth={1.8}
                    />
                    <Circle
                      cx={cx}
                      cy={cy - reach}
                      r={2.8}
                      fill={sel ? color : colors.text}
                    />
                  </G>
                )}
                {sel && (
                  <Circle
                    cx={x + w}
                    cy={y + h}
                    r={8}
                    fill={color}
                    stroke={colors.surface}
                    strokeWidth={2}
                  />
                )}
                {/* Rotate handle: drag it round to turn the item */}
                {sel && labelsUnder && (
                  <G>
                    <Line
                      x1={cx}
                      y1={y}
                      x2={cx}
                      y2={y - ROTATE_OFFSET}
                      stroke={color}
                      strokeWidth={1.5}
                    />
                    <Circle
                      cx={cx}
                      cy={y - ROTATE_OFFSET}
                      r={9}
                      fill={colors.surface}
                      stroke={color}
                      strokeWidth={2}
                    />
                    <Path
                      d={`M${cx - 4} ${
                        y - ROTATE_OFFSET + 1.5
                      } a4 4 0 1 1 3 3.8 M${cx - 1} ${
                        y - ROTATE_OFFSET + 5.3
                      } l-0.6 -3.4 l3.2 0.8`}
                      stroke={color}
                      strokeWidth={1.4}
                      fill="none"
                    />
                  </G>
                )}
              </G>
              {(!labelsUnder || fh >= 40) && (
                <SvgText
                  x={cx}
                  y={
                    labelsUnder ? cy + fh / 2 - 5 : y + h / 2 + (small ? 3 : -1)
                  }
                  fontSize={labelsUnder ? 8 : small ? 8 : 10}
                  fontWeight="700"
                  fill={sel ? color : colors.textSecondary}
                  textAnchor="middle"
                >
                  {r.label.length > 14 ? `${r.label.slice(0, 13)}…` : r.label}
                </SvgText>
              )}
              {showSize && !labelsUnder && (
                <SvgText
                  x={x + w / 2}
                  y={y + h / 2 + 11}
                  fontSize={8}
                  fill={colors.textMuted}
                  textAnchor="middle"
                >
                  {`${num(r.w)} × ${num(r.h)}`}
                </SvgText>
              )}
            </G>
          );
        })}

        {/* 8 directions: 3 × 3 Vastu zone grid, turned with north */}
        <G clipPath="url(#plotClip)">
          {zones.lines.map(([a, b], i) => (
            <Line
              key={`z${i}`}
              x1={sx(a.x)}
              y1={sy(a.y)}
              x2={sx(b.x)}
              y2={sy(b.y)}
              stroke={color}
              strokeOpacity={0.55}
              strokeWidth={1.2}
              strokeDasharray="5 4"
            />
          ))}
        </G>

        {/* Furniture inside rooms (floor plan view) */}
        {!labelsUnder &&
          plan.rooms.flatMap(r =>
            (r.interior ?? []).map(it => (
              <Rect
                key={`${r.id}/${it.id}`}
                transform={
                  it.facingDeg
                    ? `rotate(${it.facingDeg} ${sx(
                        it.rect.x + it.rect.w / 2,
                      )} ${sy(it.rect.y + it.rect.h / 2)})`
                    : undefined
                }
                x={sx(it.rect.x)}
                y={sy(it.rect.y + it.rect.h)}
                width={it.rect.w * k}
                height={it.rect.h * k}
                fill={colors.surface}
                stroke={
                  tones?.[`${r.id}/${it.id}`] === 'bad'
                    ? colors.danger
                    : tones?.[`${r.id}/${it.id}`] === 'good'
                    ? colors.success
                    : colors.textMuted
                }
                strokeWidth={1}
              />
            )),
          )}

        {!labelsUnder && zoneLabels}

        {/* Main door */}
        {plan.entrance && (
          <G>
            <Circle
              cx={sx(plan.entrance.x)}
              cy={sy(plan.entrance.y)}
              r={9}
              fill={colors.accent}
            />
            <Path
              d={`M${sx(plan.entrance.x) - 3.5} ${sy(plan.entrance.y)} h7 M${sx(
                plan.entrance.x,
              )} ${sy(plan.entrance.y) - 3.5} v7`}
              stroke={colors.textOnDark}
              strokeWidth={1.8}
            />
          </G>
        )}

        {/* Side directions (what each wall faces) or plot size */}
        <G>
          <SvgText
            x={ox + plotW / 2}
            y={oy - 10}
            fontSize={11}
            fontWeight="800"
            fill={color}
            textAnchor="middle"
          >
            {`${sides.top} · ${fmt(plan.width)}`}
          </SvgText>
          <SvgText
            x={ox + plotW / 2}
            y={oy + plotH + 20}
            fontSize={11}
            fontWeight="800"
            fill={color}
            textAnchor="middle"
          >
            {`${sides.bottom} · ${fmt(plan.width)}`}
          </SvgText>
          <SvgText
            x={ox - 10}
            y={oy + plotH / 2}
            fontSize={11}
            fontWeight="800"
            fill={color}
            textAnchor="middle"
            transform={`rotate(-90 ${ox - 10} ${oy + plotH / 2})`}
          >
            {`${sides.left} · ${fmt(plan.depth)}`}
          </SvgText>
          <SvgText
            x={ox + plotW + 10}
            y={oy + plotH / 2}
            fontSize={11}
            fontWeight="800"
            fill={color}
            textAnchor="middle"
            transform={`rotate(90 ${ox + plotW + 10} ${oy + plotH / 2})`}
          >
            {`${sides.right} · ${fmt(plan.depth)}`}
          </SvgText>
        </G>

        {/* North needle: red tip and "N" point where north is on the drawing */}
        <G transform={`rotate(${plan.northAngleDeg} ${size - 24} 26)`}>
          <Circle
            cx={size - 24}
            cy={26}
            r={13}
            fill={colors.surface}
            stroke={colors.border}
          />
          <Path d={`M${size - 24} 15 l4.5 11 h-9 z`} fill={colors.danger} />
          <Path d={`M${size - 24} 37 l4.5 -11 h-9 z`} fill={colors.textMuted} />
        </G>
        {/* "N" placed by trig: text inside a rotated group renders in the wrong place on iOS */}
        <SvgText
          x={size - 24 + Math.sin((plan.northAngleDeg * Math.PI) / 180) * 19}
          y={26 - Math.cos((plan.northAngleDeg * Math.PI) / 180) * 19 + 3.5}
          fontSize={9}
          fontWeight="800"
          fill={colors.danger}
          textAnchor="middle"
        >
          N
        </SvgText>
      </Svg>

      {/* Item icons (RN views over the drawing; lucide icons are SVG components) */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {icons.map(i => {
          const Icon = roomIcon(i.type);
          return (
            <View
              key={i.key}
              style={[
                styles.icon,
                {
                  left: i.x - i.size / 2,
                  top: i.y - i.size / 2,
                  transform: [{ rotate: `${i.deg}deg` }],
                },
              ]}
            >
              <Icon size={i.size} color={i.color} strokeWidth={2} />
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  icon: { position: 'absolute' },
  board: {
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
});
