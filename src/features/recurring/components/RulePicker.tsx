import { Pressable, Text, View } from 'react-native';

import { RECURRENCE_RULES, type RecurrenceRule } from '@/core/db/schema';
import { colors } from '@/core/theme/colors';
import { makeStyles } from '@/core/theme/theme';
import { fonts } from '@/core/theme/typography';
import { tr } from '@/i18n/tr';
import { ISO_WEEKDAYS, type IsoWeekday } from '../domain/recurrence';

interface RulePickerProps {
  rule: RecurrenceRule;
  weekdays: IsoWeekday[];
  onChange: (rule: RecurrenceRule, weekdays: IsoWeekday[]) => void;
}

/** Her gün / Hafta içi / Seçili günler + gün düğmeleri. */
export function RulePicker({ rule, weekdays, onChange }: RulePickerProps) {
  const styles = useStyles();
  const toggleDay = (day: IsoWeekday) =>
    onChange(
      'custom',
      weekdays.includes(day) ? weekdays.filter((d) => d !== day) : [...weekdays, day],
    );

  return (
    <View style={styles.wrap}>
      <View style={styles.row} accessibilityRole="radiogroup">
        {RECURRENCE_RULES.map((r) => {
          const selected = r === rule;
          return (
            <Pressable
              key={r}
              onPress={() => onChange(r, weekdays)}
              style={[styles.chip, selected && styles.selected]}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
            >
              <Text style={[styles.text, selected && styles.selectedText]}>
                {tr.routines.rules[r]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {rule === 'custom' && (
        <View style={styles.days}>
          {ISO_WEEKDAYS.map((day) => {
            const on = weekdays.includes(day);
            return (
              <Pressable
                key={day}
                onPress={() => toggleDay(day)}
                style={[styles.day, on && styles.selected]}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
              >
                <Text style={[styles.dayText, on && styles.selectedText]}>
                  {tr.weekdaysShort[day - 1]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  wrap: { gap: 10 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: t.surface,
    borderWidth: 1,
    borderColor: t.surfaceBorder,
  },
  selected: {
    backgroundColor: colors.postIt.yellow,
    borderColor: 'transparent',
    boxShadow: t.shadows.soft,
  },
  text: { fontSize: 14, fontFamily: fonts.bodyBold, color: t.textSoft },
  selectedText: { fontFamily: fonts.bodyHeavy, color: colors.ink },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
  day: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.surface,
    borderWidth: 1,
    borderColor: t.surfaceBorder,
  },
  dayText: { fontSize: 12, fontFamily: fonts.bodyBold, color: t.textSoft },
}));
