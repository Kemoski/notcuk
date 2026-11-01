import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/core/theme/colors';
import { fonts } from '@/core/theme/typography';
import { combineDayAndTime, toTimeString } from '@/core/time/day';
import { useToday } from '@/core/time/dayStore';
import { tr } from '@/i18n/tr';
import { DEFAULT_EVENING_SUMMARY_TIME } from '../data/settingsRepository';
import { useSettingsStore } from '../store';

/** "Akşam özeti": Kapalı ya da seçilen saatte "Bugün N görevin kaldı" (post-it üzerinde). */
export function EveningSummarySetting() {
  const today = useToday();
  const time = useSettingsStore((s) => s.settings?.eveningSummaryTime ?? null);
  const setTime = useSettingsStore((s) => s.setEveningSummaryTime);

  const pickTime = () =>
    DateTimePickerAndroid.open({
      value: combineDayAndTime(today, time ?? DEFAULT_EVENING_SUMMARY_TIME),
      mode: 'time',
      is24Hour: true,
      onChange: (event, date) => {
        if (event.type === 'set' && date) setTime(toTimeString(date));
      },
    });

  return (
    <View>
      <Text style={styles.subTitle}>{tr.settings.summaryTitle}</Text>
      <Text style={styles.help}>{tr.settings.summaryHelp}</Text>
      <View style={styles.row} accessibilityRole="radiogroup">
        <Option
          label={tr.settings.summaryOff}
          selected={time === null}
          onPress={() => setTime(null)}
        />
        <Option
          label={time ?? tr.settings.summaryPick}
          selected={time !== null}
          onPress={pickTime}
        />
      </View>
    </View>
  );
}

function Option({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.option, selected && styles.selected]}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
    >
      <Text style={styles.optionText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  subTitle: { fontSize: 15, fontFamily: fonts.bodyHeavy, color: colors.ink },
  help: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: fonts.body,
    color: colors.inkSoft,
  },
  row: { flexDirection: 'row', gap: 8, marginTop: 10 },
  option: {
    minWidth: 80,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  selected: { backgroundColor: colors.postIt.yellow, transform: [{ rotate: '-3deg' }] },
  optionText: { fontSize: 16, fontFamily: fonts.bodyHeavy, color: colors.ink },
});
