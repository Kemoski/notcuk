import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import DraggableFlatList, { ScaleDecorator } from 'react-native-draggable-flatlist';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Confetti } from '@/core/components/Confetti';
import { PaperBackground } from '@/core/components/PaperBackground';
import { PostItCard } from '@/core/components/PostItCard';
import type { Task } from '@/core/db/schema';
import { colors } from '@/core/theme/colors';
import { makeStyles } from '@/core/theme/theme';
import { fonts } from '@/core/theme/typography';
import { formatDayLong, formatDayTitle, isPastDay } from '@/core/time/day';
import { useToday } from '@/core/time/dayStore';
import { tr } from '@/i18n/tr';
import { taskRepository } from '../data/repository';
import { useCarriedSources } from '../data/useCarriedSources';
import { useDayTasks } from '../data/useDayTasks';
import { splitForDisplay } from '../domain/task';
import { useTodayStore } from '../store';
import { useDayCelebration } from '../useDayCelebration';
import { useTaskActions } from '../useTaskActions';
import { DateStrip } from './DateStrip';
import { EmptyState } from './EmptyState';
import { TodayHeader } from './TodayHeader';
import { TaskRow } from './TaskRow';

export function TodayScreen() {
  const styles = useStyles();
  const today = useToday();
  const selectedDay = useTodayStore((s) => s.selectedDay) ?? today;
  const selectDay = useTodayStore((s) => s.selectDay);

  const dayTasks = useDayTasks(selectedDay);
  const { timed, untimed } = useMemo(() => splitForDisplay(dayTasks), [dayTasks]);
  const carriedSources = useCarriedSources();
  const actions = useTaskActions(today);

  const isToday = selectedDay === today;
  const readOnly = isPastDay(selectedDay, today);
  const doneCount = dayTasks.filter((t) => t.status === 'done').length;
  const allDone = isToday && dayTasks.length > 0 && doneCount === dayTasks.length;
  const burst = useDayCelebration(selectedDay, allDone);
  const title = formatDayTitle(selectedDay, today);
  const subtitle = [
    title === formatDayLong(selectedDay) ? null : formatDayLong(selectedDay),
    tr.today.taskCount(dayTasks.length, doneCount),
  ]
    .filter(Boolean)
    .join(' · ');

  const openTask = (task: Task) => router.push({ pathname: '/task/[id]', params: { id: task.id } });
  const openNew = () =>
    router.push({ pathname: '/task/[id]', params: { id: 'new', day: selectedDay } });

  /** Kartın durumuna ve güne göre hangi eylemlerin açık olduğu. */
  const rowProps = (task: Task) => ({
    task,
    onPress: () => openTask(task),
    onToggle: readOnly ? undefined : () => actions.toggle(task),
    onDelete: readOnly ? undefined : () => actions.remove(task),
    onCarry: task.status === 'missed' ? () => actions.carry(task) : undefined,
    carried: carriedSources.has(task.id),
  });

  return (
    <View style={styles.screen}>
      <PaperBackground />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <TodayHeader
          title={title}
          subtitle={subtitle}
          onBackToToday={isToday ? undefined : () => selectDay(null)}
        />

        <DateStrip
          today={today}
          selected={selectedDay}
          onSelect={(day) => selectDay(day === today ? null : day)}
        />

        {readOnly && (
          <View style={styles.notice}>
            <Text style={styles.noticeText}>{tr.today.pastDayNotice}</Text>
          </View>
        )}

        <DraggableFlatList
          data={untimed}
          keyExtractor={(task) => task.id}
          onDragEnd={({ data }) =>
            taskRepository.reorder(
              selectedDay,
              data.map((t) => t.id),
            )
          }
          containerStyle={styles.list}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            allDone || timed.length > 0 ? (
              <View>
                {allDone && (
                  <PostItCard color="green" tilt={-1.5} style={styles.banner}>
                    <Text style={styles.bannerTitle}>{tr.today.allDoneTitle}</Text>
                    <Text style={styles.bannerText}>{tr.today.allDoneText}</Text>
                  </PostItCard>
                )}
                {timed.map((task, i) => (
                  <View key={task.id} style={styles.rowGap}>
                    <TaskRow {...rowProps(task)} position={i + 1} />
                  </View>
                ))}
              </View>
            ) : undefined
          }
          ListEmptyComponent={
            timed.length === 0 ? (
              <EmptyState message={isToday ? tr.today.empty : tr.today.emptyOtherDay} />
            ) : undefined
          }
          renderItem={({ item, drag, isActive, getIndex }) => (
            <ScaleDecorator activeScale={1.03}>
              <View style={styles.rowGap}>
                <TaskRow
                  {...rowProps(item)}
                  position={timed.length + (getIndex() ?? 0) + 1}
                  onDrag={readOnly ? undefined : drag}
                  isDragging={isActive}
                />
              </View>
            </ScaleDecorator>
          )}
        />

        {!readOnly && (
          <Pressable
            onPress={openNew}
            style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
            accessibilityRole="button"
            accessibilityLabel={tr.today.addTask}
          >
            <Text style={styles.fabText}>+</Text>
          </Pressable>
        )}

        {burst > 0 && <Confetti burst={burst} />}
        {actions.snackbar}
      </SafeAreaView>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  screen: { flex: 1, backgroundColor: t.background },
  safe: { flex: 1 },
  notice: {
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: t.surfaceBorder,
  },
  noticeText: { fontSize: 13, fontFamily: fonts.bodyBold, color: t.textSoft },
  list: { flex: 1 },
  listContent: { paddingTop: 12, paddingBottom: 140 },
  rowGap: { marginBottom: 14 },
  banner: { marginHorizontal: 32, marginBottom: 18 },
  bannerTitle: { fontSize: 32, lineHeight: 36, fontFamily: fonts.hand, color: colors.ink },
  bannerText: { fontSize: 14, fontFamily: fonts.bodyBold, color: colors.inkSoft },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 32,
    width: 66,
    height: 66,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.postIt.yellow,
    boxShadow: t.shadows.lifted,
    transform: [{ rotate: '-6deg' }],
  },
  fabPressed: { transform: [{ rotate: '0deg' }, { scale: 0.94 }] },
  fabText: { fontSize: 36, lineHeight: 40, fontFamily: fonts.bodyHeavy, color: colors.ink },
}));
