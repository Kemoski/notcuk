import { Pressable, StyleSheet, Text, View } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';

import { PostItCard } from '@/core/components/PostItCard';
import type { Task } from '@/core/db/schema';
import { colors } from '@/core/theme/colors';
import { tiltFromId } from '@/core/theme/tilt';
import { fonts } from '@/core/theme/typography';
import { tr } from '@/i18n/tr';

interface TaskRowProps {
  task: Task;
  /** Listede gösterilen sıra numarası (1'den başlar). */
  position: number;
  onPress: () => void;
  /** Verilmezse (geçmiş gün) kaydırarak silme kapalıdır. */
  onDelete?: () => void;
  /** Yalnızca saatsiz görevlerde verilir: uzun basınca sürüklemeyi başlatır. */
  onDrag?: () => void;
  isDragging?: boolean;
}

export function TaskRow({ task, position, onPress, onDelete, onDrag, isDragging }: TaskRowProps) {
  const label = `${position}. ${task.title}`;

  return (
    <ReanimatedSwipeable
      enabled={!!onDelete && !isDragging}
      friction={1.5}
      rightThreshold={96}
      overshootRight={false}
      onSwipeableOpen={onDelete}
      containerStyle={styles.swipe}
      renderRightActions={(progress) => <DeleteAction progress={progress} />}
    >
      <Pressable
        onPress={onPress}
        onLongPress={onDrag}
        delayLongPress={250}
        disabled={isDragging}
        accessibilityRole="button"
        accessibilityLabel={task.time ? `${label}, ${task.time}` : label}
      >
        <PostItCard
          color={task.color}
          tilt={isDragging ? 0 : tiltFromId(task.id)}
          lifted={isDragging}
        >
          <View style={styles.row}>
            <Text style={styles.title} numberOfLines={2}>
              {label}
            </Text>
            {task.time && (
              <View style={styles.timeChip}>
                <Text style={styles.timeText}>{task.time}</Text>
              </View>
            )}
          </View>
          {task.note && (
            <Text style={styles.note} numberOfLines={1}>
              {task.note}
            </Text>
          )}
        </PostItCard>
      </Pressable>
    </ReanimatedSwipeable>
  );
}

/**
 * Kart eğik ve kenarlardan girintili olduğu için arkadaki eylem alanı
 * dinlenirken görünür kalıyordu; yalnızca kaydırma başlayınca belirir.
 */
function DeleteAction({ progress }: { progress: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.15], [0, 1], Extrapolation.CLAMP),
  }));
  return (
    <Animated.View style={[styles.deleteAction, style]}>
      <Text style={styles.deleteText}>{tr.common.delete}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  swipe: { paddingHorizontal: 20, overflow: 'visible' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { flex: 1, fontSize: 26, lineHeight: 30, fontFamily: fonts.hand, color: colors.ink },
  timeChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
  },
  timeText: { fontSize: 14, fontFamily: fonts.bodyHeavy, color: colors.ink },
  note: {
    marginTop: 4,
    marginRight: 16,
    fontSize: 14,
    fontFamily: fonts.body,
    color: colors.inkSoft,
  },
  deleteAction: {
    flex: 1,
    marginTop: 8,
    marginRight: 20,
    borderRadius: 18,
    backgroundColor: colors.missed,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  deleteText: { color: '#FFFFFF', fontSize: 16, fontFamily: fonts.bodyHeavy },
});
