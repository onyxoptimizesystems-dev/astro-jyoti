import React from 'react';
import { StyleSheet, View } from 'react-native';
import { CheckSquare, Square } from 'lucide-react-native';
import {
  AppText,
  Card,
  ChipGroup,
  InfoNote,
  Input,
  PressableScale,
  QueryView,
  SectionHeader,
  SkeletonReport,
} from '@/components/common';
import type { LalKitabMakaanQuery } from '@/hooks/useLalKitabMakaan';
import type { LkMakaanForm } from '@/hooks/useLkMakaanAnswers';
import type { LkMakaan } from '@/services/api/modules/astrology';
import { grahaName } from '@/utils/kpPromises';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { lkText, noteText } from '@/utils/lalKitab';
import {
  LK_CORNER_OPTIONS,
  LK_DOOR_OPTIONS,
  LK_SHAPE_OPTIONS,
  lkAnswerLines,
  lkChecklistGroups,
  lkOptions,
  lkRoomLine,
  lkSeatLine,
} from '@/utils/lkMakaan';
import { colors, moduleColors, spacing } from '@/utils/theme';
import { LkLinesCard } from './LkLinesCard';
import { LkSeatPlan } from './LkSeatPlan';

const C = moduleColors.astrology;

interface LkMakaanViewProps {
  query: LalKitabMakaanQuery;
  form: LkMakaanForm;
  lang: KundaliLang;
}

/** Lal Kitab P6: the home as the chart sees it, a short house questionnaire and its readings. */
export function LkMakaanView({ query, form, lang }: LkMakaanViewProps) {
  return (
    <QueryView query={query} skeleton={<SkeletonReport />}>
      {m => (
        <View style={styles.gap}>
          <ChartCards m={m} lang={lang} />
          <Questions form={form} lang={lang} />
          <LkLinesCard
            title={bi(lang, 'Readings for your answers', 'आपके जवाबों का फल')}
            subtitle="AS p421–423"
            lines={lkAnswerLines(m, lang)}
            empty={bi(
              lang,
              'Answer the questions above to see readings.',
              'फल देखने के लिए ऊपर के सवालों के जवाब दें।',
            )}
          />
          <SignsCard m={m} form={form} lang={lang} />
          {m.signs.length > 0 && (
            <LkLinesCard
              title={bi(
                lang,
                'What these signs mean for you',
                'इन निशानियों का आप पर असर',
              )}
              lines={m.signs.map(s => lkText(s.text, lang))}
              empty=""
            />
          )}
          <LkLinesCard
            title={bi(lang, 'Household practices', 'घर के उपाय')}
            lines={m.practices.map(
              p => `${lkText(p.text, lang)} (${p.source})`,
            )}
            empty=""
          />
          {m.notes.map(n => (
            <InfoNote key={n.code} text={noteText(n, lang)} />
          ))}
        </View>
      )}
    </QueryView>
  );
}

interface PartProps {
  m: LkMakaan;
  lang: KundaliLang;
}

function ChartCards({ m, lang }: PartProps) {
  return (
    <>
      <Card>
        <SectionHeader
          title={bi(lang, 'Saturn and building a house', 'शनि और मकान बनाना')}
          subtitle={`${bi(lang, 'Saturn in house', 'शनि खाना')} ${
            m.saturn.house
          } · ${m.saturn.source}`}
        />
        <AppText variant="small">{lkText(m.saturn.text, lang)}</AppText>
        <AppText variant="small" color={colors.textMuted} style={styles.line}>
          {lkText(m.saturn.note, lang)}
        </AppText>
      </Card>
      <LkLinesCard
        title={bi(lang, 'Your chart in your home', 'आपकी कुंडली आपके घर में')}
        subtitle={lkText(m.roomNote, lang)}
        lines={[
          ...m.rooms.map(r => lkRoomLine(r, lang)),
          ...m.chartLines.map(n => noteText(n, lang)),
        ]}
        empty=""
      />
      <LkSeatPlan seats={m.seats} lang={lang} />
      <LkLinesCard
        title={bi(lang, 'What to keep where', 'क्या कहाँ रखें')}
        subtitle="AS p65, p424"
        lines={[
          ...m.seatLines.map(n => noteText(n, lang)),
          ...m.seats.map(s => lkSeatLine(s, lang)),
        ]}
        empty=""
      />
      <LkLinesCard
        title={bi(lang, 'Courtyard of each house', 'हर खाने का आँगन')}
        subtitle="AS p64–65"
        lines={m.courtyards.map(c => lkText(c.text, lang))}
        empty=""
      />
    </>
  );
}

function Questions({ form, lang }: { form: LkMakaanForm; lang: KundaliLang }) {
  return (
    <Card>
      <SectionHeader
        title={bi(lang, 'About your house', 'आपके घर के बारे में')}
        subtitle={bi(
          lang,
          'Answer what you know; leave the rest.',
          'जो पता हो वही बताएँ; बाकी छोड़ दें।',
        )}
      />
      <Label text={bi(lang, 'Main door faces', 'मुख्य दरवाज़े की दिशा')} />
      <ChipGroup
        options={lkOptions(LK_DOOR_OPTIONS, lang)}
        value={form.door ?? null}
        onChange={form.setDoor}
        color={C.main}
      />
      <Label text={bi(lang, 'Corners of the plot', 'प्लॉट के कोने')} />
      <ChipGroup
        options={LK_CORNER_OPTIONS.map(n => ({
          value: String(n),
          label: String(n),
        }))}
        value={form.corners ? String(form.corners) : null}
        onChange={v => form.setCorners(Number(v))}
        color={C.main}
      />
      <Label text={bi(lang, 'Plot shape', 'प्लॉट का आकार')} />
      <ChipGroup
        options={lkOptions(LK_SHAPE_OPTIONS, lang)}
        value={form.shape}
        onChange={form.setShape}
        color={C.main}
      />
      <View style={styles.field}>
        <Input
          label={bi(
            lang,
            'Room sizes in your own hand-lengths',
            'कमरों का नाप अपने हाथ से',
          )}
          placeholder="15x7, 12x10"
          value={form.roomsText}
          onChangeText={form.setRoomsText}
          autoCapitalize="none"
          autoCorrect={false}
          hint={bi(
            lang,
            'Length x width inside the walls, one room per comma.',
            'दीवारों के अंदर लंबाई x चौड़ाई, हर कमरा कॉमा से अलग।',
          )}
          error={
            form.roomsInvalid
              ? bi(
                  lang,
                  'Write each room like 15x7.',
                  'हर कमरा 15x7 की तरह लिखें।',
                )
              : undefined
          }
        />
      </View>
      <View style={styles.field}>
        <Input
          label={bi(lang, 'Total roof beams', 'छत की कुल कड़ियाँ')}
          placeholder="9"
          value={form.beamsText}
          onChangeText={form.setBeamsText}
          keyboardType="number-pad"
          error={
            form.beamsInvalid
              ? bi(
                  lang,
                  'Enter a number from 1 to 500.',
                  '1 से 500 तक संख्या लिखें।',
                )
              : undefined
          }
        />
      </View>
    </Card>
  );
}

function SignsCard({ m, form, lang }: PartProps & { form: LkMakaanForm }) {
  return (
    <Card>
      <SectionHeader
        title={bi(lang, 'Signs in your house', 'आपके घर की निशानियाँ')}
        subtitle={`${bi(
          lang,
          'Tick what is true',
          'जो सही हो उस पर निशान लगाएँ',
        )} · ${m.checklistSource}`}
      />
      {lkChecklistGroups(m.checklist).map(g => (
        <View key={g.planet} style={styles.group}>
          <AppText variant="small" weight="600" color={colors.textMuted}>
            {grahaName(g.planet, lang)}
          </AppText>
          {g.items.map(item => {
            const on = form.signs.includes(item.code);
            const Icon = on ? CheckSquare : Square;
            return (
              <PressableScale
                key={item.code}
                onPress={() => form.toggleSign(item.code)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                style={styles.check}
              >
                <Icon size={18} color={on ? C.main : colors.textMuted} />
                <AppText variant="small" style={styles.checkText}>
                  {lkText(item.text, lang)}
                </AppText>
              </PressableScale>
            );
          })}
        </View>
      ))}
    </Card>
  );
}

const Label = ({ text }: { text: string }) => (
  <AppText variant="small" weight="600" style={styles.label}>
    {text}
  </AppText>
);

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
  line: { marginTop: spacing.xs },
  label: { marginTop: spacing.md, marginBottom: spacing.xs },
  field: { marginTop: spacing.md },
  group: { marginTop: spacing.sm },
  check: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  checkText: { flex: 1 },
});
