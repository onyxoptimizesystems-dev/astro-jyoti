import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppText,
  Button,
  Card,
  Chip,
  ChipGroup,
  errorMessage,
  FadeInView,
  Header,
  InfoNote,
  Input,
  QueryView,
  Screen,
  Skeleton,
} from '@/components/common';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import {
  useGetVastuPlanQuery,
  useGetVastuProjectQuery,
  useSaveVastuPlanModelMutation,
} from '@/services/api/modules/vastu';
import type { BuildingDetails, PlotDetails, SiteDetails, StairDetails } from '@/services/api/modules/vastu/types';
import { colors, moduleColors, radius, spacing } from '@/utils/theme';
import {
  BAD_FIND_OPTS,
  CARDINAL_OPTS,
  CLIMB_OPTS,
  CORNER_OPTS,
  DIR8,
  fromYesNo,
  GOOD_FIND_OPTS,
  HIGH_OPTS,
  Option,
  PIT_OPTS,
  SECTION_TITLES,
  SHAPE_OPTS,
  SOIL_OPTS,
  SURROUNDING_OPTS,
  toggle,
  toYesNo,
  TURN_OPTS,
  UNDER_OPTS,
  WATER_OPTS,
  YES_NO,
} from '@/utils/vastuQuestions';

const C = moduleColors.vastu;

/** One question: title, optional book hint, then its answer control. */
function Question({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <View style={styles.question}>
      <AppText variant="bodyStrong">{title}</AppText>
      {hint && (
        <AppText variant="caption" color={colors.textMuted}>
          {hint}
        </AppText>
      )}
      {children}
    </View>
  );
}

/** Single choice; tapping the selected chip again clears the answer. */
function One<T extends string>({ options, value, onChange }: { options: Option<T>[]; value: T | null | undefined; onChange: (v: T | null) => void }) {
  return <ChipGroup options={options} value={value ?? null} onChange={v => onChange(v === value ? null : v)} color={C.main} />;
}

function Many<T extends string>({ options, value, onChange }: { options: Option<T>[]; value: T[] | undefined; onChange: (v: T[]) => void }) {
  return (
    <View style={styles.chips}>
      {options.map(o => (
        <Chip
          key={o.value}
          label={o.label}
          color={C.main}
          selected={(value ?? []).includes(o.value)}
          onPress={() => onChange(toggle(value, o.value))}
        />
      ))}
    </View>
  );
}

function YesNo({ value, onChange }: { value: boolean | null | undefined; onChange: (v: boolean | null) => void }) {
  return <One options={YES_NO} value={toYesNo(value)} onChange={v => onChange(v == null ? null : fromYesNo(v))} />;
}

function Count({ value, onChange, placeholder }: { value: number | null | undefined; onChange: (v: number | null) => void; placeholder: string }) {
  return (
    <Input
      keyboardType="number-pad"
      placeholder={placeholder}
      value={value == null ? '' : String(value)}
      onChangeText={t => {
        const n = parseInt(t.replace(/\D/g, ''), 10);
        onChange(Number.isFinite(n) ? n : null);
      }}
    />
  );
}

/** Questions from Saral Vastu Shastra that the drawing cannot answer. */
export function PlotQuestionsScreen({ route, navigation }: MainScreenProps<typeof ROUTES.VASTU_PLOT_QUESTIONS>) {
  const { planId, section } = route.params;
  const plan = useGetVastuPlanQuery(planId);
  const project = useGetVastuProjectQuery(plan.data?.projectId ?? '', { skip: !plan.data?.projectId });
  const [save, { isLoading, error }] = useSaveVastuPlanModelMutation();
  const [d, setD] = useState<PlotDetails>({});
  const [loaded, setLoaded] = useState(false);
  const meta = SECTION_TITLES[section];

  useEffect(() => {
    if (!loaded && plan.data?.planModel) {
      const pd = plan.data.planModel.plotDetails ?? {};
      // Older plans only had the lowest side; show it as a low side.
      setD(pd.slopeTowards && !pd.lowSides?.length ? { ...pd, lowSides: [pd.slopeTowards] } : pd);
      setLoaded(true);
    }
  }, [loaded, plan.data]);

  const set = (patch: Partial<PlotDetails>) => setD(x => ({ ...x, ...patch }));
  const setSite = (patch: Partial<SiteDetails>) => setD(x => ({ ...x, site: { ...x.site, ...patch } }));
  const setBuilding = (patch: Partial<BuildingDetails>) => setD(x => ({ ...x, building: { ...x.building, ...patch } }));
  const setStairs = (patch: Partial<StairDetails>) =>
    setD(x => ({ ...x, building: { ...x.building, stairs: { ...x.building?.stairs, ...patch } } }));

  const onSave = async () => {
    const model = plan.data?.planModel;
    if (!model) return;
    try {
      await save({ planId, model: { ...model, plotDetails: { ...d, slopeTowards: null } } }).unwrap();
      navigation.goBack();
    } catch {
      // shown below
    }
  };

  const planType = project.data?.planType;
  const isShop = planType === 'shop' || planType === 'office';
  const s = d.site ?? {};
  const b = d.building ?? {};
  const st = b.stairs ?? {};

  return (
    <Screen
      header={<Header title={meta.title} subtitle={meta.titleHi} />}
      keyboard
      footer={<Button title="Save answers" color={C.main} onPress={onSave} loading={isLoading} disabled={!loaded} />}
    >
      <QueryView query={plan} skeleton={<Skeleton height={420} radius={radius.xl} />}>
        {() => (
          <FadeInView style={styles.gap}>
            <AppText variant="body" color={colors.textSecondary}>
              Answer what you know and skip the rest — every answer makes the report more accurate. Tap a selected
              answer again to clear it.
            </AppText>

            {section === 'shape' && (
              <>
                <Card style={styles.gap}>
                  <Question title="Shape of the plot" hint="Leave empty to read it from your drawing. Book p.14–15.">
                    <One options={SHAPE_OPTS} value={d.declaredShape} onChange={v => set({ declaredShape: v })} />
                  </Question>
                  <Question title="Roads touch which sides?">
                    <Many options={DIR8} value={d.roadSides} onChange={v => set({ roadSides: v })} />
                  </Question>
                </Card>
                <Card style={styles.gap}>
                  <Question title="Which sides of the land are higher?" hint="Pick every high side. Book p.17–25.">
                    <Many options={HIGH_OPTS} value={d.highSides} onChange={v => set({ highSides: v })} />
                  </Question>
                  <Question title="Which sides are lower? (where rain water flows)">
                    <Many options={DIR8} value={d.lowSides} onChange={v => set({ lowSides: v })} />
                  </Question>
                </Card>
                <Card style={styles.gap}>
                  <Question title="Corners that stick out" hint="A corner extended beyond the square. Book p.15–16.">
                    <Many options={CORNER_OPTS} value={d.extendedCorners} onChange={v => set({ extendedCorners: v })} />
                  </Question>
                  <Question title="Corners that are cut" hint="Only if your drawing shows a plain rectangle.">
                    <Many options={CORNER_OPTS} value={d.cutCorners} onChange={v => set({ cutCorners: v })} />
                  </Question>
                </Card>
              </>
            )}

            {section === 'land' && (
              <>
                <InfoNote text="These tests are done on empty land before building. Skip them for a built home." />
                <Card style={styles.gap}>
                  <Question title="Colour of the soil" hint="Book p.11, 17.">
                    <One options={SOIL_OPTS} value={s.soilColour} onChange={v => setSite({ soilColour: v })} />
                  </Question>
                  <Question
                    title="Pit test"
                    hint="Dig a pit one cubit (≈ 1.5 ft) deep and fill it back with the same soil. Book p.12."
                  >
                    <One options={PIT_OPTS} value={s.pitRefill} onChange={v => setSite({ pitRefill: v })} />
                  </Question>
                  <Question title="Water test" hint="Fill the pit with water at sunset; look next morning. Book p.13.">
                    <One options={WATER_OPTS} value={s.waterPit} onChange={v => setSite({ waterPit: v })} />
                  </Question>
                </Card>
                <Card style={styles.gap}>
                  <Question title="Found while digging — good signs" hint="Book p.13.">
                    <Many options={GOOD_FIND_OPTS} value={s.finds} onChange={v => setSite({ finds: v })} />
                  </Question>
                  <Question title="Found while digging — needs care">
                    <Many options={BAD_FIND_OPTS} value={s.finds} onChange={v => setSite({ finds: v })} />
                  </Question>
                </Card>
                <Card style={styles.gap}>
                  <Question title="Around the plot" hint="Pick anything that applies. Book p.7, 13, 71–81.">
                    <Many options={SURROUNDING_OPTS} value={s.surroundings} onChange={v => setSite({ surroundings: v })} />
                  </Question>
                </Card>
              </>
            )}

            {section === 'building' && (
              <>
                <Card style={styles.gap}>
                  <Question title="Outside walls with a door" hint="Include the main door. Book p.27–33.">
                    <Many options={CARDINAL_OPTS} value={b.doorSides} onChange={v => setBuilding({ doorSides: v })} />
                  </Question>
                  <Question title="Number of doors in the house" hint="An odd number of doors, and of windows (5, 11, 21), is auspicious.">
                    <Count value={b.doorCount} onChange={v => setBuilding({ doorCount: v })} placeholder="e.g. 5" />
                  </Question>
                  <Question title="Number of windows">
                    <Count value={b.windowCount} onChange={v => setBuilding({ windowCount: v })} placeholder="e.g. 11" />
                  </Question>
                  <Question title="Many or large windows on the south-west?" hint="Book p.4.">
                    <YesNo value={b.bigWindowsSouthWest} onChange={v => setBuilding({ bigWindowsSouthWest: v })} />
                  </Question>
                </Card>
                <Card style={styles.gap}>
                  <AppText variant="h3">Staircase</AppText>
                  <Question title="Which way do you climb?" hint="Book p.40.">
                    <One options={CLIMB_OPTS} value={st.climb} onChange={v => setStairs({ climb: v })} />
                  </Question>
                  <Question title="Which way does it turn while climbing?">
                    <One options={TURN_OPTS} value={st.turn} onChange={v => setStairs({ turn: v })} />
                  </Question>
                  <Question title="Number of steps" hint="Odd, ideally leaving 2 when divided by 3 (5, 11, 17…).">
                    <Count value={st.steps} onChange={v => setStairs({ steps: v })} placeholder="e.g. 17" />
                  </Question>
                  <Question title="What is under the stairs?" hint="Book p.33, 42.">
                    <One options={UNDER_OPTS} value={st.under} onChange={v => setStairs({ under: v })} />
                  </Question>
                  <Question title="Is it a spiral staircase?">
                    <YesNo value={st.spiral} onChange={v => setStairs({ spiral: v })} />
                  </Question>
                  <Question title="Seen straight from the main door?">
                    <YesNo value={st.visibleFromEntrance} onChange={v => setStairs({ visibleFromEntrance: v })} />
                  </Question>
                  <Question title="Built over the main door?">
                    <YesNo value={st.overMainDoor} onChange={v => setStairs({ overMainDoor: v })} />
                  </Question>
                  <Question title="A pillar under the stairs?">
                    <YesNo value={st.pillarBelow} onChange={v => setStairs({ pillarBelow: v })} />
                  </Question>
                </Card>
                {isShop && (
                  <Card style={styles.gap}>
                    <AppText variant="h3">Shop shutters</AppText>
                    <Question title="Shutter kept open at which end?" hint="Book p.64, 67.">
                      <Many options={DIR8} value={b.shuttersOpen} onChange={v => setBuilding({ shuttersOpen: v })} />
                    </Question>
                    <Question title="Shutter kept closed at which end?">
                      <Many options={DIR8} value={b.shuttersClosed} onChange={v => setBuilding({ shuttersClosed: v })} />
                    </Question>
                  </Card>
                )}
              </>
            )}

            {error && <InfoNote text={errorMessage(error) ?? 'Could not save'} tone="warning" />}
          </FadeInView>
        )}
      </QueryView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.lg },
  question: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
