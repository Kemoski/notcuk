import { Pressable, StyleSheet, View } from 'react-native';

import { TASK_COLORS, type TaskColor } from '@/core/db/schema';
import { colors, shadows } from '@/core/theme/colors';
import { tr } from '@/i18n/tr';

interface ColorPickerProps {
  value: TaskColor;
  onChange: (color: TaskColor) => void;
}

/** Küçük post-it kareleri; seçili olan havaya kalkar. */
export function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {TASK_COLORS.map((color, i) => {
        const selected = value === color;
        return (
          <Pressable
            key={color}
            onPress={() => onChange(color)}
            hitSlop={4}
            style={[
              styles.swatch,
              {
                backgroundColor: colors.postIt[color],
                transform: [{ rotate: `${i % 2 === 0 ? -4 : 4}deg` }],
              },
              selected && styles.selected,
            ]}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={tr.colors[color]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  swatch: {
    width: 40,
    height: 40,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.hairline,
    boxShadow: shadows.soft,
  },
  selected: {
    borderWidth: 2.5,
    borderColor: colors.ink,
    boxShadow: shadows.card,
    transform: [{ rotate: '0deg' }, { scale: 1.12 }],
  },
});
