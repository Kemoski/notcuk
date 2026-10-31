import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PaperBackground } from '@/core/components/PaperBackground';
import { PostItCard } from '@/core/components/PostItCard';
import { colors, shadows } from '@/core/theme/colors';
import { fonts } from '@/core/theme/typography';
import { formatDayLong } from '@/core/time/day';
import { useToday } from '@/core/time/dayStore';
import { DAY_END_OPTIONS, DEFAULT_DAY_END_TIME } from '@/core/time/logicalDay';
import { tr } from '@/i18n/tr';
import { NotificationSettings } from './components/NotificationSettings';
import { useSettingsStore } from './store';

export function SettingsScreen() {
  const today = useToday();
  const dayEndTime = useSettingsStore((s) => s.settings?.dayEndTime ?? DEFAULT_DAY_END_TIME);
  const setDayEndTime = useSettingsStore((s) => s.setDayEndTime);

  return (
    <View style={styles.screen}>
      <PaperBackground />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={styles.back}
            accessibilityRole="button"
            accessibilityLabel={tr.common.back}
          >
            <Text style={styles.backText}>‹</Text>
          </Pressable>
          <Text style={styles.title} accessibilityRole="header">
            {tr.settings.title}
          </Text>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <PostItCard color="blue" tilt={-1}>
            <Text style={styles.sectionTitle}>{tr.settings.dayEnd}</Text>
            <Text style={styles.help}>{tr.settings.dayEndHelp}</Text>

            <View style={styles.options} accessibilityRole="radiogroup">
              {DAY_END_OPTIONS.map((time) => {
                const selected = time === dayEndTime;
                return (
                  <Pressable
                    key={time}
                    onPress={() => setDayEndTime(time)}
                    style={[styles.option, selected && styles.optionSelected]}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                  >
                    <Text style={styles.optionText}>{time}</Text>
                    {time === DEFAULT_DAY_END_TIME && (
                      <Text style={styles.optionHint}>{tr.settings.dayEndDefault}</Text>
                    )}
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.current}>{tr.settings.currentDay(formatDayLong(today))}</Text>
          </PostItCard>

          <NotificationSettings />
        </ScrollView>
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
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
    boxShadow: shadows.soft,
  },
  backText: { fontSize: 30, lineHeight: 34, fontFamily: fonts.bodyHeavy, color: colors.ink },
  title: { fontSize: 46, lineHeight: 52, fontFamily: fonts.hand, color: colors.ink },
  content: { padding: 20, paddingTop: 16, paddingBottom: 48, gap: 24 },
  sectionTitle: { fontSize: 30, lineHeight: 34, fontFamily: fonts.hand, color: colors.ink },
  help: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: fonts.body,
    color: colors.inkSoft,
  },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  option: {
    minWidth: 72,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  optionSelected: {
    backgroundColor: colors.postIt.yellow,
    boxShadow: shadows.card,
    transform: [{ rotate: '-3deg' }],
  },
  optionText: { fontSize: 16, fontFamily: fonts.bodyHeavy, color: colors.ink },
  optionHint: { fontSize: 10, fontFamily: fonts.bodyBold, color: colors.inkSoft },
  current: { marginTop: 16, fontSize: 14, fontFamily: fonts.bodyBold, color: colors.ink },
});
