import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import type { TaskStatus } from '@/core/db/schema';
import { colors } from '@/core/theme/colors';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const SIZE = 30;
export const DRAW_DURATION_MS = 400;

/** Elle çizilmiş gibi hafif titrek kare. */
const BOX =
  'M6 6.5 Q5 4.6 7.4 4.8 L22.4 4.3 Q25.4 4.2 25.1 7.2 L25.6 22.6 Q25.7 25.6 22.7 25.3 L7.2 25.7 Q4.5 25.8 4.8 22.9 Z';
const TICK = 'M8.5 15.5 Q11 17.5 13 21 Q17 12 24.5 7.5';
const CROSS = 'M9.5 9.5 Q15 15 20.5 21 M20.8 9.2 Q15 14.5 9.3 20.8';
// Çizgilerin yaklaşık uzunlukları (biraz fazlası): kesik çizgi bu kadar kaydırılınca iz görünmez.
const TICK_LENGTH = 28;
const CROSS_LENGTH = 32;

interface HandDrawnCheckboxProps {
  status: TaskStatus;
  /** Verilmezse kutu dokunulamaz (geçmiş gün ya da kaçırılmış görev). */
  onPress?: () => void;
  /** Ekran okuyucu için: "Fizik ödevi, yapıldı". */
  accessibilityLabel: string;
}

/**
 * Durum yalnızca renkle değil şekille de anlatılır: boş kare, yeşil tik, kırmızı çarpı.
 * Durum değişince tik/çarpı ~400 ms'de çizilir ve kutu hafifçe zıplar; ilk
 * görüntülemede animasyon yoktur. Animasyonlar UI thread'inde (Reanimated) çalışır.
 */
export function HandDrawnCheckbox({ status, onPress, accessibilityLabel }: HandDrawnCheckboxProps) {
  const drawn = useSharedValue(status === 'pending' ? 0 : 1);
  const scale = useSharedValue(1);
  const mounted = useRef(false);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (status === 'pending') {
      drawn.value = 0;
      return;
    }
    drawn.value = 0;
    drawn.value = withTiming(1, { duration: DRAW_DURATION_MS, easing: Easing.out(Easing.cubic) });
    scale.value = withSequence(
      withTiming(1.2, { duration: 140 }),
      withSpring(1, { damping: 7, stiffness: 260 }),
    );
  }, [status, drawn, scale]);

  const tickProps = useAnimatedProps(() => ({
    strokeDashoffset: TICK_LENGTH * (1 - drawn.value),
  }));
  const crossProps = useAnimatedProps(() => ({
    strokeDashoffset: CROSS_LENGTH * (1 - drawn.value),
  }));
  const bounce = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      hitSlop={10}
      style={styles.hit}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: status === 'done', disabled: !onPress }}
      accessibilityLabel={accessibilityLabel}
    >
      <Animated.View style={bounce}>
        <Svg width={SIZE} height={SIZE} viewBox="0 0 30 30">
          <Path
            d={BOX}
            fill="rgba(255, 255, 255, 0.7)"
            stroke={colors.ink}
            strokeWidth={2.2}
            strokeLinejoin="round"
          />
          {status === 'done' && (
            <AnimatedPath
              d={TICK}
              fill="none"
              stroke={colors.done}
              strokeWidth={3.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={TICK_LENGTH}
              animatedProps={tickProps}
            />
          )}
          {status === 'missed' && (
            <AnimatedPath
              d={CROSS}
              fill="none"
              stroke={colors.missed}
              strokeWidth={3.4}
              strokeLinecap="round"
              strokeDasharray={CROSS_LENGTH}
              animatedProps={crossProps}
            />
          )}
        </Svg>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // 30 px kutu + 10 px hitSlop her yönde = 50 dp dokunma alanı.
  hit: { width: SIZE, height: SIZE },
});
