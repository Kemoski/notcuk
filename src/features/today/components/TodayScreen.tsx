import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import DraggableFlatList, { ScaleDecorator } from 'react-native-draggable-flatlist';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PaperBackground } from '@/core/components/PaperBackground';
import { PostItCard } from '@/core/components/PostItCard';
import { Snackbar } from '@/core/components/Snackbar';
import type { Task } from '@/core/db/schema';
import { colors, shadows } from '@/core/theme/colors';
import { fonts } from '@/core/theme/typography';
import { useClock } from '@/core/time/ClockContext';
import { formatDayLong, formatDayTitle, isPastDay, toDayKey } from '@/core/time/day';
import { tr } from '@/i18n/tr';
import { taskRepository } from '../data/repository';
import { useDayTasks } from '../data/useDayTasks';
import { splitForDisplay } from '../domain/task';
import { useTodayStore } from '../store';
import { DateStrip } from './DateStrip';
import { TaskRow } from './TaskRow';

export function TodayScreen() {
  const clock = useClock();
  const today = toDayKey(clock.now());
  const selectedDay = useTodayStore((s) => s.selectedDay) ?? today;
  const selectDay = useTodayStore((s) => s.selectDay);

  const dayTasks = useDayTasks(selectedDay);
  const { timed, untimed } = useMemo(() => splitForDisplay(dayTasks), [dayTasks]);

  const [deleted, setDeleted] = useState<{ task: Task; key: number } | null>(null);
  const dismissSnackbar = useCallback(() => setDeleted(null), []);

  const isToday = selectedDay === today;
  const readOnly = isPastDay(selectedDay, today);
  const title = formatDayTitle(selectedDay, today);
  const subtitle = [
    title === formatDayLong(selectedDay) ? null : formatDayLong(selectedDay),
    tr.today.taskCount(dayTasks.length),
  ]
    .filter(Boolean)
    .join(' · ');

  const openTask = (task: Task) => router.push({ pathname: '/task/[id]', params: { id: task.id } });
  const openNew = () =>
    router.push({ pathname: '/task/[id]', params: { id: 'new', day: selectedDay } });

  const deleteTask = (task: Task) => {
    const removed = taskRepository.remove(task.id);
    if (removed) setDeleted((prev) => ({ task: removed, key: (prev?.key ?? 0) + 1 }));
  };

  const undoDelete = () => {
    if (deleted) taskRepository.restore(deleted.task);
    setDeleted(null);
  };

  return (
    <View style={styles.screen}>
      <PaperBackground />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title} accessibilityRole="header">
              {title}
            </Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
          {!isToday && (
            <Pressable
              onPress={() => selectDay(null)}
              style={styles.todayButton}
              accessibilityRole="button"
            >
              <Text style={styles.todayButtonText}>{tr.today.backToToday}</Text>
            </Pressable>
          )}
        </View>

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
            timed.length > 0 ? (
              <View>
                {timed.map((task, i) => (
                  <View key={task.id} style={styles.rowGap}>
                    <TaskRow
                      task={task}
                      position={i + 1}
                      onPress={() => openTask(task)}
                      onDelete={readOnly ? undefined : () => deleteTask(task)}
                    />
                  </View>
                ))}
              </View>
            ) : undefined
          }
          ListEmptyComponent={
            timed.length === 0 ? (
              <PostItCard color="yellow" tilt={-2} style={styles.empty}>
                <Text style={styles.emptyText}>
                  {isToday ? tr.today.empty : tr.today.emptyOtherDay}
                </Text>
              </PostItCard>
            ) : undefined
          }
          renderItem={({ item, drag, isActive, getIndex }) => (
            <ScaleDecorator activeScale={1.03}>
              <View style={styles.rowGap}>
                <TaskRow
                  task={item}
                  position={timed.length + (getIndex() ?? 0) + 1}
                  onPress={() => openTask(item)}
                  onDelete={readOnly ? undefined : () => deleteTask(item)}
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

        {deleted && (
          <Snackbar
            message={tr.today.taskDeleted}
            actionLabel={tr.common.undo}
            onAction={undoDelete}
            onDismiss={dismissSnackbar}
            showKey={deleted.key}
          />
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  headerText: { flex: 1 },
  title: { fontSize: 46, lineHeight: 52, fontFamily: fonts.hand, color: colors.ink },
  subtitle: { fontSize: 14, fontFamily: fonts.bodyBold, color: colors.inkSoft },
  todayButton: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: colors.card,
    boxShadow: shadows.soft,
  },
  todayButtonText: { fontSize: 14, fontFamily: fonts.bodyHeavy, color: colors.ink },
  notice: {
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: 'rgba(59, 58, 54, 0.07)',
  },
  noticeText: { fontSize: 13, fontFamily: fonts.bodyBold, color: colors.inkSoft },
  list: { flex: 1 },
  listContent: { paddingTop: 12, paddingBottom: 140 },
  rowGap: { marginBottom: 14 },
  empty: { marginTop: 40, marginHorizontal: 48 },
  emptyText: {
    paddingVertical: 12,
    textAlign: 'center',
    fontSize: 26,
    lineHeight: 30,
    fontFamily: fonts.hand,
    color: colors.ink,
  },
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
    boxShadow: shadows.lifted,
    transform: [{ rotate: '-6deg' }],
  },
  fabPressed: { transform: [{ rotate: '0deg' }, { scale: 0.94 }] },
  fabText: { fontSize: 36, lineHeight: 40, fontFamily: fonts.bodyHeavy, color: colors.ink },
});
