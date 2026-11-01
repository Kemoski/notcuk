import { Pressable, StyleSheet, Text, View } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';

import { PostItCard } from '@/core/components/PostItCard';
import { StickerIcon } from '@/core/components/StickerIcon';
import { HandDrawnCheckbox } from '@/core/components/HandDrawnCheckbox';
import type { Task } from '@/core/db/schema';
import { isStickerKey } from '@/core/stickers';
import { colors } from '@/core/theme/colors';
import { tiltFromId } from '@/core/theme/tilt';
import { fonts } from '@/core/theme/typography';
import { tr } from '@/i18n/tr';

interface TaskRowProps {
  task: Task;
  /** Listede gösterilen sıra numarası (1'den başlar). */
  position: number;
  onPress: () => void;
  /** Tik at / geri al. Verilmezse kutu dokunulamaz. */
  onToggle?: () => void;
  /** Verilmezse (geçmiş gün) kaydırarak silme kapalıdır. */
  onDelete?: () => void;
  /** Yalnızca saatsiz görevlerde verilir: uzun basınca sürüklemeyi başlatır. */
  onDrag?: () => void;
  isDragging?: boolean;
  /** Kaçırılan görevde "Bugüne taşı"; zaten taşındıysa yalnızca bilgi gösterilir. */
  onCarry?: () => void;
  carried?: boolean;
}

export function TaskRow({
  task,
  position,
  onPress,
  onToggle,
  onDelete,
  onDrag,
  isDragging,
  onCarry,
  carried,
}: TaskRowProps) {
  const label = `${position}. ${task.title}`;
  const statusLabel = tr.task.status[task.status];
  const missed = task.status === 'missed';
  const done = task.status === 'done';
  const sticker = isStickerKey(task.sticker) ? task.sticker : null;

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
        accessibilityLabel={[label, task.time, statusLabel].filter(Boolean).join(', ')}
      >
        <PostItCard
          color={task.color}
          missed={missed}
          tilt={isDragging ? 0 : tiltFromId(task.id)}
          lifted={isDragging}
        >
          <View style={[styles.row, sticker && styles.rowWithSticker]}>
            <HandDrawnCheckbox
              status={task.status}
              onPress={onToggle}
              accessibilityLabel={`${task.title}, ${statusLabel}`}
            />
            <Text
              style={[styles.title, done && styles.doneText, missed && styles.missedText]}
              numberOfLines={2}
            >
              {label}
            </Text>
            {task.templateId && (
              <Text style={styles.repeat} accessibilityLabel={tr.routines.badge}>
                ↻
              </Text>
            )}
            {task.time && (
              <View style={styles.timeChip}>
                <Text style={styles.timeText}>{task.time}</Text>
              </View>
            )}
          </View>
          {task.note && (
            <Text style={[styles.note, done && styles.doneText]} numberOfLines={1}>
              {task.note}
            </Text>
          )}
          {missed && (onCarry || carried) && (
            <View style={styles.footer}>
              {carried ? (
                <Text style={styles.carriedText}>{tr.task.alreadyCarried}</Text>
              ) : (
                <Pressable onPress={onCarry} style={styles.carry} accessibilityRole="button">
                  <Text style={styles.carryText}>{tr.task.carry} →</Text>
                </Pressable>
              )}
            </View>
          )}
          {sticker && (
            <View style={styles.sticker} pointerEvents="none">
              <StickerIcon name={sticker} size={40} />
            </View>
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
  // Sağ üst köşedeki sticker saat çipinin üstüne binmesin.
  rowWithSticker: { paddingRight: 22 },
  sticker: { position: 'absolute', top: -14, right: -10, transform: [{ rotate: '12deg' }] },
  title: { flex: 1, fontSize: 26, lineHeight: 30, fontFamily: fonts.hand, color: colors.ink },
  doneText: { opacity: 0.55 },
  missedText: { textDecorationLine: 'line-through', color: colors.missed },
  timeChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
  },
  repeat: { fontSize: 18, fontFamily: fonts.bodyHeavy, color: colors.inkSoft },
  timeText: { fontSize: 14, fontFamily: fonts.bodyHeavy, color: colors.ink },
  note: {
    marginTop: 4,
    marginLeft: 42,
    marginRight: 16,
    fontSize: 14,
    fontFamily: fonts.body,
    color: colors.inkSoft,
  },
  footer: { flexDirection: 'row', marginTop: 10, marginLeft: 42 },
  carry: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: colors.ink,
  },
  carryText: { fontSize: 14, fontFamily: fonts.bodyHeavy, color: colors.postIt.yellow },
  carriedText: { fontSize: 13, fontFamily: fonts.bodyBold, color: colors.inkSoft },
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
