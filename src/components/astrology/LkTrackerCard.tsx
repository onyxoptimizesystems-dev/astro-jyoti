import React from 'react';
import { StyleSheet, View } from 'react-native';
import { CalendarCheck } from 'lucide-react-native';
import {
  AppText,
  Button,
  Card,
  InfoNote,
  ProgressBar,
} from '@/components/common';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import {
  dayNumber,
  doneToday,
  LkTrackedRemedy,
  missedDays,
  trackerProgress,
  trackerStatus,
} from '@/utils/lkRemedyTracker';
import { colors, moduleColors, spacing } from '@/utils/theme';

const C = moduleColors.astrology;

interface LkTrackerCardProps {
  tracked: LkTrackedRemedy;
  today: Date;
  lang: KundaliLang;
  onMark: () => void;
  onRestart: () => void;
  onStop: () => void;
}

/** The remedy being kept up: day count, today's tick, and what to do after a miss or at the end. */
export function LkTrackerCard({
  tracked,
  today,
  lang,
  onMark,
  onRestart,
  onStop,
}: LkTrackerCardProps) {
  const status = trackerStatus(tracked, today);
  const missed = missedDays(tracked, today);
  const day = Math.min(dayNumber(tracked, today), tracked.days);
  const title = bi(lang, tracked.titleEn, tracked.titleHi);
  return (
    <Card>
      <View style={styles.head}>
        <CalendarCheck size={18} color={C.main} />
        <AppText variant="bodyStrong" style={styles.title}>
          {bi(lang, 'Your remedy', 'आपका उपाय')}: {title}
        </AppText>
      </View>
      <AppText variant="small" color={colors.textSecondary} style={styles.gap}>
        {bi(
          lang,
          `Day ${day} of ${tracked.days} · ${tracked.done.length} done`,
          `${tracked.days} में से दिन ${day} · ${tracked.done.length} पूरे`,
        )}
      </AppText>
      <View style={styles.gap}>
        <ProgressBar value={trackerProgress(tracked)} color={C.main} />
      </View>

      {status === 'running' && (
        <>
          {doneToday(tracked, today) ? (
            <AppText variant="small" color={colors.success} style={styles.gap}>
              {bi(lang, 'Done for today.', 'आज का हो गया।')}
            </AppText>
          ) : (
            <>
              <AppText variant="small" color={C.dark} style={styles.gap}>
                {bi(
                  lang,
                  'Not marked yet today — do it before sunset.',
                  'आज अभी बाकी है — सूर्यास्त से पहले करें।',
                )}
              </AppText>
              <Button
                title={bi(lang, 'Mark today done', 'आज पूरा हुआ')}
                onPress={onMark}
                color={C.main}
                size="sm"
                style={styles.gap}
              />
            </>
          )}
          {missed.length > 0 && (
            <View style={styles.gap}>
              <InfoNote
                tone="warning"
                text={bi(
                  lang,
                  `${missed.length} day(s) missed. Try not to break a remedy; if you must stop, keep milk-washed rice with you.`,
                  `${missed.length} दिन छूटे। उपाय न तोड़ें; रुकना पड़े तो दूध में धुले चावल पास रखें।`,
                )}
              />
            </View>
          )}
        </>
      )}

      {status === 'broken' && (
        <>
          <View style={styles.gap}>
            <InfoNote
              tone="warning"
              text={bi(
                lang,
                'A day near the end (day 39 or later) was missed, so Lal Kitab asks you to start again.',
                'आख़िर के पास (39वाँ दिन या बाद) एक दिन छूटा, इसलिए लाल किताब फिर से शुरू करने को कहती है।',
              )}
            />
          </View>
          <Button
            title={bi(lang, 'Start again', 'फिर से शुरू करें')}
            onPress={onRestart}
            color={C.main}
            size="sm"
            style={styles.gap}
          />
        </>
      )}

      {status === 'complete' && (
        <View style={styles.gap}>
          <InfoNote
            tone="success"
            text={bi(
              lang,
              'This remedy is finished. Pause for a while, then start the next one.',
              'यह उपाय पूरा हुआ। कुछ दिन रुककर अगला शुरू करें।',
            )}
          />
        </View>
      )}

      <Button
        title={
          status === 'complete'
            ? bi(lang, 'Clear', 'हटाएँ')
            : bi(lang, 'Stop tracking', 'ट्रैक करना बंद करें')
        }
        onPress={onStop}
        variant="ghost"
        size="sm"
        style={styles.gap}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { flex: 1 },
  gap: { marginTop: spacing.sm },
});
