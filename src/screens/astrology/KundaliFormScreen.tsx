import React, { useEffect, useRef, useState } from 'react';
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
import { LanguageSwitch } from '@/components/astrology';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useLanguage } from '@/hooks/useLanguage';
import { Mandala } from '@/images';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import {
  BirthProfile,
  Place,
  useCreateBirthProfileMutation,
  useGetBirthProfilesQuery,
  useSearchPlacesQuery,
  useUpdateBirthProfileMutation,
} from '@/services/api/modules/astrology';
import { placeDescription, placeLabel } from '@/utils/astrology';
import { capitalize, formatDate } from '@/utils/format';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { profileChanges, splitBirthDateTime } from '@/utils/selfChart';
import { colors, moduleColors, spacing } from '@/utils/theme';

const C = moduleColors.astrology;

const RELATIONS = [
  { value: 'self', label: 'Self', labelHi: 'स्वयं' },
  { value: 'spouse', label: 'Spouse', labelHi: 'जीवनसाथी' },
  { value: 'child', label: 'Child', labelHi: 'संतान' },
  { value: 'parent', label: 'Parent', labelHi: 'माता-पिता' },
  { value: 'other', label: 'Other', labelHi: 'अन्य' },
] as const;

const GENDERS = [
  { value: 'male', label: 'Male', labelHi: 'पुरुष' },
  { value: 'female', label: 'Female', labelHi: 'महिला' },
  { value: 'other', label: 'Other', labelHi: 'अन्य' },
] as const;

/** Chip options in the chosen language. */
const inLang = <T extends string>(
  list: readonly { value: T; label: string; labelHi: string }[],
  lang: KundaliLang,
) => list.map(o => ({ value: o.value, label: bi(lang, o.label, o.labelHi) }));

const relationLabel = (p: BirthProfile, lang: KundaliLang) => {
  if (p.isSelf) return bi(lang, 'Your chart', 'आपकी कुंडली');
  const r = RELATIONS.find(x => x.value === p.relation);
  return r ? bi(lang, r.label, r.labelHi) : capitalize(p.relation);
};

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
  route,
}: MainScreenProps<typeof ROUTES.KUNDALI_FORM>) {
  const [lang] = useLanguage();
  const profiles = useGetBirthProfilesQuery();
  const editId = route.params?.profileId;
  const editing = editId
    ? profiles.data?.find(p => p.id === editId)
    : undefined;
  const [name, setName] = useState('');
  const [relation, setRelation] = useState<BirthProfile['relation']>('self');
  const [gender, setGender] = useState<BirthProfile['gender']>('male');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [placeQuery, setPlaceQuery] = useState('');
  const [place, setPlace] = useState<Place | null>(null);
  /** Editing: the saved birthplace, kept until another place is searched for. */
  const [keptPlace, setKeptPlace] = useState<string | null>(null);
  const prefilled = useRef(false);
  useEffect(() => {
    if (!editing || prefilled.current) return;
    prefilled.current = true;
    const { date: d, time: t } = splitBirthDateTime(editing.birthDateTime);
    setName(editing.name);
    setRelation(editing.relation);
    setGender(editing.gender);
    setDate(d);
    setTime(t);
    setKeptPlace(editing.place);
  }, [editing]);
  const debounced = useDebouncedValue(placeQuery);
  const places = useSearchPlacesQuery(debounced, {
    skip: debounced.trim().length < 2 || !!place,
  });
  const [create, created] = useCreateBirthProfileMutation();
  const [update, updated] = useUpdateBirthProfileMutation();
  const isLoading = created.isLoading || updated.isLoading;
  const error = created.error ?? updated.error;

  const iso = toIso(date, time);
  const valid =
    name.trim().length >= 2 && !!iso && (!!place || (!!editing && !!keptPlace));

  const submit = async () => {
    if (!iso) return;
    if (editing) {
      const changes = profileChanges(editing, {
        name: name.trim(),
        relation,
        gender,
        birthDateTime: iso,
        placeId: place?.id,
      });
      try {
        if (Object.keys(changes).length)
          await update({ id: editing.id, ...changes }).unwrap();
        navigation.goBack();
      } catch {
        // shown below
      }
      return;
    }
    if (!place) return;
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
          eyebrow={bi(lang, 'जन्म कुंडली', 'Janam Kundali')}
          title={
            editId
              ? bi(lang, 'Edit birth details', 'जन्म विवरण बदलें')
              : bi(lang, 'Janam Kundali', 'जन्म कुंडली')
          }
          subtitle={
            editId
              ? bi(
                  lang,
                  'A new date, time or place redraws the whole chart.',
                  'नई तिथि, समय या स्थान से पूरी कुंडली फिर बनती है।',
                )
              : bi(
                  lang,
                  'Birth chart, planets, dasha and predictions.',
                  'जन्म कुंडली, ग्रह, दशा और फल।',
                )
          }
          from={C.dark}
          to={C.main}
          art={<Mandala size={200} />}
        />
      }
      footer={
        <Button
          title={
            editId
              ? bi(lang, 'Save changes', 'बदलाव सहेजें')
              : bi(lang, 'Make my kundali', 'मेरी कुंडली बनाएँ')
          }
          icon={Sparkles}
          color={C.main}
          onPress={submit}
          loading={isLoading}
          disabled={!valid}
        />
      }
    >
      <LanguageSwitch />
      <QueryView
        query={profiles}
        skeleton={<SkeletonList count={1} />}
        isEmpty={d => d.length === 0 || !!editId}
        empty={<></>}
      >
        {items => (
          <FadeInView>
            <SectionHeader title={bi(lang, 'Saved profiles', 'सहेजी गई कुंडलियाँ')} />
            <Card>
              {items.map((p, i) => (
                <View key={p.id}>
                  {i > 0 && <Divider inset={50} />}
                  <ListItem
                    icon={UserRound}
                    iconColor={C.main}
                    iconBackground={C.light}
                    title={p.name}
                    subtitle={`${relationLabel(p, lang)} · ${formatDate(
                      p.birthDateTime,
                      lang,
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
                  title={bi(lang, 'Kundli Milan', 'कुंडली मिलान')}
                  subtitle={bi(lang, 'Match two saved profiles · 36-guna score', 'दो सहेजी कुंडलियों का मिलान · 36 गुण')}
                  onPress={() => navigation.navigate(ROUTES.KUNDLI_MILAN)}
                />
              </Card>
            )}
          </FadeInView>
        )}
      </QueryView>

      <FadeInView index={1} style={styles.form}>
        <SectionHeader
          title={
            editId
              ? bi(lang, 'Birth details', 'जन्म विवरण')
              : bi(lang, 'New birth details', 'नया जन्म विवरण')
          }
          subtitle={bi(lang, 'Exact birth time gives the most accurate chart', 'सही जन्म समय से सबसे सटीक कुंडली बनती है')}
        />
        <Input
          label={bi(lang, 'Name', 'नाम')}
          icon={UserRound}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          placeholder={bi(lang, 'Full name', 'पूरा नाम')}
        />
        <ChipGroup
          options={inLang(RELATIONS, lang)}
          value={relation}
          onChange={setRelation}
          color={C.main}
          scroll
        />
        <ChipGroup
          options={inLang(GENDERS, lang)}
          value={gender}
          onChange={setGender}
          color={C.main}
        />
        <View style={styles.row}>
          <View style={styles.flex}>
            <Input
              label={bi(lang, 'Date of birth', 'जन्म तिथि')}
              icon={CalendarDays}
              value={date}
              onChangeText={v => setDate(maskDate(v))}
              placeholder="DD/MM/YYYY"
              keyboardType="number-pad"
              error={
                date.length === 10 && !toIso(date, '00:00')
                  ? bi(lang, 'Check the date', 'तिथि जाँचें')
                  : undefined
              }
            />
          </View>
          <View style={styles.time}>
            <Input
              label={bi(lang, 'Time (24h)', 'समय (24 घंटे)')}
              icon={Clock}
              value={time}
              onChangeText={v => setTime(maskTime(v))}
              placeholder="HH:MM"
              keyboardType="number-pad"
            />
          </View>
        </View>

        <Input
          label={bi(lang, 'Birthplace', 'जन्म स्थान')}
          icon={MapPin}
          value={place ? placeLabel(place) : keptPlace ?? placeQuery}
          onChangeText={v => {
            setPlace(null);
            setKeptPlace(null);
            setPlaceQuery(v);
          }}
          placeholder={bi(lang, 'Search city, town or village', 'शहर, कस्बा या गाँव खोजें')}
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
                {bi(lang, 'No places found', 'कोई स्थान नहीं मिला')}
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
                    description={placeDescription(p, lang)}
                    onPress={() => setPlace(p)}
                    color={C.main}
                  />
                ))}
              </View>
            )}
          </QueryView>
        )}
        <AppText variant="caption" color={colors.textMuted}>
          {bi(lang, 'Village not listed? Pick the nearest town — a few km barely changes the chart.', 'गाँव सूची में नहीं है? पास का कस्बा चुनें — कुछ किमी से कुंडली में लगभग फ़र्क़ नहीं पड़ता।')}{' '}
          Places © GeoNames (CC BY 4.0)
        </AppText>
      </FadeInView>

      {error && (
        <InfoNote
          tone="warning"
          text={errorMessage(error) ??
            bi(lang, 'Could not save the details', 'विवरण सहेजा नहीं जा सका')}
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
