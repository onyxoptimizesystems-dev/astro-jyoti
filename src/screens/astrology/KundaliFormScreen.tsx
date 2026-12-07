import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  HeartHandshake,
  CalendarDays,
  Clock,
  MapPin,
  Sparkles,
  UserRound,
} from 'lucide-react-native';
import {
  AppText,
  Button,
  Card,
  ChipGroup,
  Divider,
  errorMessage,
  FadeInView,
  HeroHeader,
  InfoNote,
  Input,
  ListItem,
  OptionCard,
  QueryView,
  Screen,
  SectionHeader,
  Skeleton,
  SkeletonList,
} from '@/components/common';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { Mandala } from '@/images';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import {
  BirthProfile,
  Place,
  useCreateBirthProfileMutation,
  useGetBirthProfilesQuery,
  useSearchPlacesQuery,
} from '@/services/api/modules/astrology';
import { placeDescription, placeLabel } from '@/utils/astrology';
import { capitalize, formatDate } from '@/utils/format';
import { colors, moduleColors, spacing } from '@/utils/theme';

const C = moduleColors.astrology;

const RELATIONS = [
  { value: 'self', label: 'Self' },
  { value: 'spouse', label: 'Spouse' },
  { value: 'child', label: 'Child' },
  { value: 'parent', label: 'Parent' },
  { value: 'other', label: 'Other' },
] as const;

const GENDERS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
] as const;

/** "17/08/1994" + "06:40" → local wall-clock time; the server applies the birthplace timezone. */
const toIso = (date: string, time: string): string | null => {
  const d = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(date);
  const t = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  if (!d || !t) return null;
  const [, dd, mm, yyyy] = d;
  const probe = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
  if (
    probe.getDate() !== Number(dd) ||
    probe.getMonth() !== Number(mm) - 1 ||
    probe > new Date()
  )
    return null;
  return `${yyyy}-${mm}-${dd}T${t[1]}:${t[2]}:00`;
};

/** Auto-insert separators while typing: 17081994 → 17/08/1994, 0640 → 06:40. */
const maskDate = (v: string) => {
  const n = v.replace(/\D/g, '').slice(0, 8);
  return [n.slice(0, 2), n.slice(2, 4), n.slice(4)].filter(Boolean).join('/');
};
const maskTime = (v: string) => {
  const n = v.replace(/\D/g, '').slice(0, 4);
  return n.length > 2 ? `${n.slice(0, 2)}:${n.slice(2)}` : n;
};

export function KundaliFormScreen({
  navigation,
}: MainScreenProps<typeof ROUTES.KUNDALI_FORM>) {
  const profiles = useGetBirthProfilesQuery();
  const [name, setName] = useState('');
  const [relation, setRelation] = useState<BirthProfile['relation']>('self');
  const [gender, setGender] = useState<BirthProfile['gender']>('male');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [placeQuery, setPlaceQuery] = useState('');
  const [place, setPlace] = useState<Place | null>(null);
  const debounced = useDebouncedValue(placeQuery);
  const places = useSearchPlacesQuery(debounced, {
    skip: debounced.trim().length < 2 || !!place,
  });
  const [create, { isLoading, error }] = useCreateBirthProfileMutation();

  const iso = toIso(date, time);
  const valid = name.trim().length >= 2 && !!iso && !!place;

  const submit = async () => {
    if (!iso || !place) return;
    try {
      const p = await create({
        name: name.trim(),
        relation,
        gender,
        birthDateTime: iso,
        placeId: place.id,
      }).unwrap();
      navigation.replace(ROUTES.KUNDALI, { profileId: p.id });
    } catch {
      // shown below
    }
  };

  return (
    <Screen
      keyboard
      header={
        <HeroHeader
          eyebrow="जन्म कुंडली"
          title="Janam Kundali"
          subtitle="Birth chart, planets, dasha and predictions."
          from={C.dark}
          to={C.main}
          art={<Mandala size={200} />}
        />
      }
      footer={
        <Button
          title="Make my kundali"
          icon={Sparkles}
          color={C.main}
          onPress={submit}
          loading={isLoading}
          disabled={!valid}
        />
      }
    >
      <QueryView
        query={profiles}
        skeleton={<SkeletonList count={1} />}
        isEmpty={d => d.length === 0}
        empty={<></>}
      >
        {items => (
          <FadeInView>
            <SectionHeader title="Saved profiles" />
            <Card>
              {items.map((p, i) => (
                <View key={p.id}>
                  {i > 0 && <Divider inset={50} />}
                  <ListItem
                    icon={UserRound}
                    iconColor={C.main}
                    iconBackground={C.light}
                    title={p.name}
                    subtitle={`${capitalize(p.relation)} · ${formatDate(
                      p.birthDateTime,
                    )} · ${p.place}`}
                    onPress={() =>
                      navigation.navigate(ROUTES.KUNDALI, { profileId: p.id })
                    }
                  />
                </View>
              ))}
            </Card>
            {items.length > 1 && (
              <Card style={styles.milan}>
                <ListItem
                  icon={HeartHandshake}
                  iconColor={C.main}
                  iconBackground={C.light}
                  title="Kundli Milan"
                  subtitle="Match two saved profiles · 36-guna score"
                  onPress={() => navigation.navigate(ROUTES.KUNDLI_MILAN)}
                />
              </Card>
            )}
          </FadeInView>
        )}
      </QueryView>

      <FadeInView index={1} style={styles.form}>
        <SectionHeader
          title="New birth details"
          subtitle="Exact birth time gives the most accurate chart"
        />
        <Input
          label="Name"
          icon={UserRound}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          placeholder="Full name"
        />
        <ChipGroup
          options={RELATIONS}
          value={relation}
          onChange={setRelation}
          color={C.main}
          scroll
        />
        <ChipGroup
          options={GENDERS}
          value={gender}
          onChange={setGender}
          color={C.main}
        />
        <View style={styles.row}>
          <View style={styles.flex}>
            <Input
              label="Date of birth"
              icon={CalendarDays}
              value={date}
              onChangeText={v => setDate(maskDate(v))}
              placeholder="DD/MM/YYYY"
              keyboardType="number-pad"
              error={
                date.length === 10 && !toIso(date, '00:00')
                  ? 'Check the date'
                  : undefined
              }
            />
          </View>
          <View style={styles.time}>
            <Input
              label="Time (24h)"
              icon={Clock}
              value={time}
              onChangeText={v => setTime(maskTime(v))}
              placeholder="HH:MM"
              keyboardType="number-pad"
            />
          </View>
        </View>

        <Input
          label="Birthplace"
          icon={MapPin}
          value={place ? placeLabel(place) : placeQuery}
          onChangeText={v => {
            setPlace(null);
            setPlaceQuery(v);
          }}
          placeholder="Search city, town or village"
          autoCorrect={false}
          autoCapitalize="words"
        />
        {!place && debounced.trim().length >= 2 && (
          <QueryView
            query={places}
            skeleton={<Skeleton height={60} />}
            isEmpty={d => d.length === 0}
            empty={
              <AppText variant="small" color={colors.textMuted}>
                No places found
              </AppText>
            }
          >
            {list => (
              <View style={styles.places}>
                {list.slice(0, 5).map(p => (
                  <OptionCard
                    key={p.id}
                    icon={MapPin}
                    title={p.name}
                    description={placeDescription(p)}
                    onPress={() => setPlace(p)}
                    color={C.main}
                  />
                ))}
              </View>
            )}
          </QueryView>
        )}
        <AppText variant="caption" color={colors.textMuted}>
          Village not listed? Pick the nearest town — a few km barely changes
          the chart. Places © GeoNames (CC BY 4.0)
        </AppText>
      </FadeInView>

      {error && (
        <InfoNote
          tone="warning"
          text={errorMessage(error) ?? 'Could not save the details'}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  milan: { marginTop: spacing.md },
  form: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1.4 },
  time: { flex: 1 },
  places: { gap: spacing.sm },
});
