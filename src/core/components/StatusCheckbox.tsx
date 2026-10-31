import { Pressable, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { TaskStatus } from '@/core/db/schema';
import { colors } from '@/core/theme/colors';

const SIZE = 30;

/** Elle çizilmiş gibi hafif titrek kare. */
const BOX =
  'M6 6.5 Q5 4.6 7.4 4.8 L22.4 4.3 Q25.4 4.2 25.1 7.2 L25.6 22.6 Q25.7 25.6 22.7 25.3 L7.2 25.7 Q4.5 25.8 4.8 22.9 Z';
const TICK = 'M8.5 15.5 Q11 17.5 13 21 Q17 12 24.5 7.5';
const CROSS = 'M9.5 9.5 Q15 15 20.5 21 M20.8 9.2 Q15 14.5 9.3 20.8';

interface StatusCheckboxProps {
  status: TaskStatus;
  /** Verilmezse kutu dokunulamaz (geçmiş gün ya da kaçırılmış görev). */
  onPress?: () => void;
  /** Ekran okuyucu için: "Fizik ödevi, yapıldı". */
  accessibilityLabel: string;
}

/**
 * Durum yalnızca renkle değil şekille de anlatılır: boş kare, yeşil tik, kırmızı çarpı.
 * (Çizim animasyonu Faz 4'te.)
 */
export function StatusCheckbox({ status, onPress, accessibilityLabel }: StatusCheckboxProps) {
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
      <Svg width={SIZE} height={SIZE} viewBox="0 0 30 30">
        <Path
          d={BOX}
          fill="rgba(255, 255, 255, 0.7)"
          stroke={colors.ink}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
        {status === 'done' && (
          <Path
            d={TICK}
            fill="none"
            stroke={colors.done}
            strokeWidth={3.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {status === 'missed' && (
          <Path
            d={CROSS}
            fill="none"
            stroke={colors.missed}
            strokeWidth={3.4}
            strokeLinecap="round"
          />
        )}
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // 30 px kutu + 10 px hitSlop her yönde = 50 dp dokunma alanı.
  hit: { width: SIZE, height: SIZE },
});
