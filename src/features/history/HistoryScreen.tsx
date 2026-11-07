import { format } from 'date-fns';
import { tr as trLocale } from 'date-fns/locale';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { PaperBackground } from '@/core/components/PaperBackground';
import { PostItCard } from '@/core/components/PostItCard';
import { ScreenHeader } from '@/core/components/ScreenHeader';
import { colors } from '@/core/theme/colors';
import { makeStyles } from '@/core/theme/theme';
import { fonts } from '@/core/theme/typography';
import { formatDayTitle, fromDayKey, isPastDay, type DayKey } from '@/core/time/day';
import { useToday } from '@/core/time/dayStore';
import { taskRepository } from '@/features/today/data/repository';
import { useTodayStore } from '@/features/today/store';
import { tr } from '@/i18n/tr';
import { computeStreak, doneRatio, monthGrid, ratioColor, type DayStat } from './domain/stats';

const DOT = 8;

export function HistoryScreen() {
  const styles = useStyles();
  const today = useToday();
  const selectDay = useTodayStore((s) => s.selectDay);
  const { data } = useLiveQuery(taskRepository.dayStatsQuery());

  const stats = useMemo(() => new Map<DayKey, DayStat>(data.map((s) => [s.day, s])), [data]);
  const streak = computeStreak(stats, today);

  const [cursor, setCursor] = useState(() => {
    const d = fromDayKey(today);
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const weeks = useMemo(() => monthGrid(cursor.year, cursor.month), [cursor]);
  const monthTitle = format(new Date(cursor.year, cursor.month, 1), 'LLLL yyyy', {
    locale: trLocale,
  });
  const shiftMonth = (delta: number) =>
    setCursor(({ year, month }) => {
      const d = new Date(year, month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  const openDay = (day: DayKey) => {
    selectDay(day === today ? null : day);
    router.back();
  };

  return (
    <View style={styles.screen}>
      <PaperBackground />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScreenHeader title={tr.history.title} />

        <ScrollView contentContainerStyle={styles.content}>
          <PostItCard color="yellow" tilt={-1.5}>
            <Text style={styles.streakNumber}>🔥 {streak}</Text>
            <Text style={styles.streakTitle}>{tr.history.streak(streak)}</Text>
            <Text style={styles.streakHint}>{tr.history.streakHint}</Text>
          </PostItCard>

          <View style={styles.calendar}>
            <View style={styles.monthRow}>
              <MonthButton label="‹" a11y={tr.history.prevMonth} onPress={() => shiftMonth(-1)} />
              <Text style={styles.monthTitle}>{monthTitle}</Text>
              <MonthButton label="›" a11y={tr.history.nextMonth} onPress={() => shiftMonth(1)} />
            </View>

            <View style={styles.week}>
              {tr.weekdaysShort.map((d) => (
                <Text key={d} style={[styles.cell, styles.weekday]}>
                  {d}
                </Text>
              ))}
            </View>

            {weeks.map((week, i) => (
              <View key={i} style={styles.week}>
                {week.map((day, j) =>
                  day ? (
                    <DayCell
                      key={day}
                      day={day}
                      today={today}
                      stat={stats.get(day)}
                      onPress={() => openDay(day)}
                    />
                  ) : (
                    <View key={`empty-${j}`} style={styles.cell} />
                  ),
                )}
              </View>
            ))}

            <View style={styles.legend}>
              <View style={[styles.dot, { backgroundColor: colors.done }]} />
              <Text style={styles.legendText}>{tr.history.legendDone}</Text>
              <View style={[styles.dot, { backgroundColor: colors.missed }]} />
              <Text style={styles.legendText}>{tr.history.legendMissed}</Text>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function DayCell({
  day,
  today,
  stat,
  onPress,
}: {
  day: DayKey;
  today: DayKey;
  stat: DayStat | undefined;
  onPress: () => void;
}) {
  const styles = useStyles();
  const ratio = doneRatio(stat);
  const settled = isPastDay(day, today) || day === today;
  // Geçmiş ve bugün için oran rengi; gelecekteki görevler için nötr nokta.
  const dotColor = ratio === null ? 'transparent' : settled ? ratioColor(ratio) : colors.inkSoft;
  const label = [
    formatDayTitle(day, today),
    stat ? tr.today.taskCount(stat.total, stat.done) : null,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <Pressable
      onPress={onPress}
      style={[styles.cell, day === today && styles.todayCell]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Text style={[styles.dayNumber, day === today && styles.todayNumber]}>
        {fromDayKey(day).getDate()}
      </Text>
      <Svg width={DOT} height={DOT}>
        <Circle cx={DOT / 2} cy={DOT / 2} r={DOT / 2} fill={dotColor} />
      </Svg>
    </Pressable>
  );
}

function MonthButton({
  label,
  a11y,
  onPress,
}: {
  label: string;
  a11y: string;
  onPress: () => void;
}) {
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      style={styles.monthButton}
      accessibilityRole="button"
      accessibilityLabel={a11y}
    >
      <Text style={styles.monthButtonText}>{label}</Text>
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  screen: { flex: 1, backgroundColor: t.background },
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 48, gap: 24 },
  streakNumber: { fontSize: 40, lineHeight: 46, fontFamily: fonts.hand, color: colors.ink },
  streakTitle: { fontSize: 18, fontFamily: fonts.bodyHeavy, color: colors.ink },
  streakHint: { marginTop: 4, fontSize: 13, fontFamily: fonts.body, color: colors.inkSoft },
  calendar: {
    padding: 14,
    borderRadius: 24,
    backgroundColor: t.surface,
    borderWidth: 1,
    borderColor: t.surfaceBorder,
    boxShadow: t.shadows.soft,
    gap: 4,
  },
  monthRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  monthTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 30,
    lineHeight: 34,
    fontFamily: fonts.hand,
    color: t.text,
    textTransform: 'capitalize',
  },
  monthButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  monthButtonText: { fontSize: 28, fontFamily: fonts.bodyHeavy, color: t.text },
  week: { flexDirection: 'row' },
  cell: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', gap: 3 },
  weekday: {
    minHeight: 24,
    textAlign: 'center',
    fontSize: 11,
    fontFamily: fonts.bodyBold,
    color: t.textSoft,
  },
  todayCell: { borderRadius: 14, backgroundColor: colors.postIt.yellow },
  dayNumber: { fontSize: 15, fontFamily: fonts.bodyBold, color: t.text },
  todayNumber: { fontFamily: fonts.bodyHeavy, color: colors.ink },
  dot: { width: 8, height: 8, borderRadius: 4 },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 10,
  },
  legendText: { fontSize: 12, fontFamily: fonts.bodyBold, color: t.textSoft, marginRight: 10 },
}));
