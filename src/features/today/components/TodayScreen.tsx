import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import DraggableFlatList, { ScaleDecorator } from 'react-native-draggable-flatlist';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { PaperBackground } from '@/core/components/PaperBackground';
import { PostItCard } from '@/core/components/PostItCard';
import type { Task } from '@/core/db/schema';
import { colors, shadows } from '@/core/theme/colors';
import { fonts } from '@/core/theme/typography';
import { formatDayLong, formatDayTitle, isPastDay } from '@/core/time/day';
import { useToday } from '@/core/time/dayStore';
import { tr } from '@/i18n/tr';
import { taskRepository } from '../data/repository';
import { useCarriedSources } from '../data/useCarriedSources';
import { useDayTasks } from '../data/useDayTasks';
import { splitForDisplay } from '../domain/task';
import { useTodayStore } from '../store';
import { useTaskActions } from '../useTaskActions';
import { DateStrip } from './DateStrip';
import { TaskRow } from './TaskRow';

export function TodayScreen() {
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
          <Pressable
            onPress={() => router.push('/settings')}
            style={styles.settingsButton}
            accessibilityRole="button"
            accessibilityLabel={tr.today.openSettings}
          >
            <SlidersIcon />
          </Pressable>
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
                    <TaskRow {...rowProps(task)} position={i + 1} />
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

        {actions.snackbar}
      </SafeAreaView>
    </View>
  );
}

function SlidersIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <Path
        d="M4 7h16M4 17h16"
        stroke={colors.ink}
        strokeWidth={2.2}
        strokeLinecap="round"
        fill="none"
      />
      <Circle
        cx={9}
        cy={7}
        r={2.8}
        fill={colors.postIt.yellow}
        stroke={colors.ink}
        strokeWidth={2}
      />
      <Circle
        cx={15}
        cy={17}
        r={2.8}
        fill={colors.postIt.pink}
        stroke={colors.ink}
        strokeWidth={2}
      />
    </Svg>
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
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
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
