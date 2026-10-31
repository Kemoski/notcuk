import { Pressable, StyleSheet, Text, View } from 'react-native';

import { REMINDER_OFFSETS } from '@/core/notifications/reminder';
import { colors, shadows } from '@/core/theme/colors';
import { fonts } from '@/core/theme/typography';
import { tr } from '@/i18n/tr';

interface ReminderPickerProps {
  /** null = bildirim yok. */
  value: number | null;
  onChange: (offsetMin: number | null) => void;
}

const OPTIONS: (number | null)[] = [null, ...REMINDER_OFFSETS];

export function ReminderPicker({ value, onChange }: ReminderPickerProps) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {OPTIONS.map((offset) => {
        const selected = value === offset;
        return (
          <Pressable
            key={String(offset)}
            onPress={() => onChange(offset)}
            style={[styles.chip, selected && styles.selected]}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
          >
            <Text style={[styles.text, selected && styles.selectedText]}>
              {tr.editor.reminderOption(offset)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  selected: {
    backgroundColor: colors.postIt.yellow,
    borderColor: 'transparent',
    boxShadow: shadows.soft,
  },
  text: { fontSize: 14, fontFamily: fonts.bodyBold, color: colors.inkSoft },
  selectedText: { fontFamily: fonts.bodyHeavy, color: colors.ink },
});
