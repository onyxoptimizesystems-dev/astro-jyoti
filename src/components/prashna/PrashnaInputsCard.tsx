import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ChevronDown, ChevronUp, Dices } from 'lucide-react-native';
import { AppText, Button, Card, Chip, Input, PressableScale, SegmentedControl } from '@/components/common';
import type { LagnaSource, PrashnaInputOptions } from '@/services/api/modules/prashna';
import { signName } from '@/utils/astrology';
import { castAshtamangala, parseLagnaNumber, PrashnaInputsDraft } from '@/utils/prashna';
import { colors, moduleColors, spacing } from '@/utils/theme';

const C = moduleColors.prashna;
const SIGNS = Array.from({ length: 12 }, (_, i) => i + 1);
const HEAPS = ['Past', 'Present', 'Future'];
const LAGNA_FROM: readonly { value: LagnaSource; label: string }[] = [
  { value: 'time', label: 'Time' },
  { value: 'number', label: 'Number' },
  { value: 'letter', label: 'Letter' },
];

interface PrashnaInputsCardProps {
  value: PrashnaInputsDraft;
  onChange: (next: PrashnaInputsDraft) => void;
  options: PrashnaInputOptions;
}

/** Optional traditional inputs: a sign that draws you (aroodha) and a lagna from a number or a letter. */
export function PrashnaInputsCard({ value, onChange, options }: PrashnaInputsCardProps) {
  const [open, setOpen] = useState(false);
  const set = (patch: Partial<PrashnaInputsDraft>) => onChange({ ...value, ...patch });
  const Chevron = open ? ChevronUp : ChevronDown;
  const numberBad = value.lagnaFrom === 'number' && value.number !== '' && parseLagnaNumber(value.number, options.numberMax) === null;

  return (
    <Card>
      <PressableScale onPress={() => setOpen(o => !o)} style={styles.head} accessibilityLabel="Optional traditional inputs">
        <View style={styles.flex}>
          <AppText variant="bodyStrong">Optional: traditional inputs</AppText>
          <AppText variant="caption" color={colors.textMuted}>
            A sign that draws you, a number or letter for the lagna, or ritual mode
          </AppText>
        </View>
        <Chevron size={20} color={colors.textMuted} />
      </PressableScale>

      {open && (
        <View style={styles.body}>
          <View style={styles.gap}>
            <AppText variant="label" color={C.dark} uppercase>
              A sign that draws you
            </AppText>
            <AppText variant="small" color={colors.textSecondary}>
              Without thinking, tap the sign you feel drawn to. It becomes the aroodha and adds the sutra and week check.
              Skip it to use the Moon's sign.
            </AppText>
            <View style={styles.wrap}>
              {SIGNS.map(s => (
                <Chip
                  key={s}
                  label={signName(s)}
                  selected={value.aroodhaSign === s}
                  onPress={() => set({ aroodhaSign: value.aroodhaSign === s ? null : s })}
                  color={C.main}
                />
              ))}
            </View>
          </View>

          <View style={styles.gap}>
            <AppText variant="label" color={C.dark} uppercase>
              Lagna from
            </AppText>
            <SegmentedControl
              segments={LAGNA_FROM}
              value={value.lagnaFrom}
              onChange={lagnaFrom => set({ lagnaFrom })}
              color={C.main}
            />
            {value.lagnaFrom === 'time' && (
              <AppText variant="small" color={colors.textSecondary}>
                The usual way: the sign rising at the moment you ask.
              </AppText>
            )}
            {value.lagnaFrom === 'number' && (
              <Input
                value={value.number}
                onChangeText={t => set({ number: t.replace(/\D/g, '').slice(0, 3) })}
                keyboardType="number-pad"
                placeholder={`1 to ${options.numberMax}`}
                hint="Think of your question, then pick the first number that comes to mind."
                error={numberBad ? `Enter a whole number from 1 to ${options.numberMax}` : undefined}
              />
            )}
            {value.lagnaFrom === 'letter' &&
              options.letterGroups.map(g => (
                <View key={g.label} style={styles.gap}>
                  <AppText variant="caption" color={colors.textMuted}>
                    {g.label}
                  </AppText>
                  <View style={styles.wrap}>
                    {g.letters.map(l => (
                      <Chip key={l} label={l} selected={value.letter === l} onPress={() => set({ letter: l })} color={C.main} />
                    ))}
                  </View>
                </View>
              ))}
            {value.lagnaFrom === 'letter' && (
              <AppText variant="caption" color={colors.textMuted}>
                Tap the first sound of your question as you would say it.
              </AppText>
            )}
          </View>

          <View style={styles.gap}>
            <AppText variant="label" color={C.dark} uppercase>
              Ritual mode (ashtamangala)
            </AppText>
            <AppText variant="small" color={colors.textSecondary}>
              A Kerala lot-casting: pick a number from 1 to {options.ashtamangalaMax} for each heap, or let the app cast
              them. It is chance by design and never changes the answer.
            </AppText>
            {HEAPS.map((heap, h) => (
              <View key={heap} style={styles.gap}>
                <AppText variant="caption" color={colors.textMuted}>
                  {heap}
                </AppText>
                <View style={styles.wrap}>
                  {Array.from({ length: options.ashtamangalaMax }, (_, i) => i + 1).map(n => (
                    <Chip
                      key={n}
                      label={String(n)}
                      selected={value.ashtamangala[h] === n}
                      onPress={() =>
                        set({ ashtamangala: value.ashtamangala.map((x, j) => (j === h ? (x === n ? null : n) : x)) })
                      }
                      color={C.main}
                    />
                  ))}
                </View>
              </View>
            ))}
            <Button
              title="Cast for me"
              icon={Dices}
              variant="outline"
              size="sm"
              onPress={() => set({ ashtamangala: castAshtamangala(options.ashtamangalaMax) })}
            />
          </View>
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1, gap: spacing.xs },
  body: { gap: spacing.lg, marginTop: spacing.lg },
  gap: { gap: spacing.sm },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
