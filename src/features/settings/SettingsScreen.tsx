import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PaperBackground } from '@/core/components/PaperBackground';
import { PostItCard } from '@/core/components/PostItCard';
import type { Theme } from '@/core/db/schema';
import { colors } from '@/core/theme/colors';
import { makeStyles } from '@/core/theme/theme';
import { fonts } from '@/core/theme/typography';
import { formatDayLong } from '@/core/time/day';
import { useToday } from '@/core/time/dayStore';
import { DAY_END_OPTIONS, DEFAULT_DAY_END_TIME } from '@/core/time/logicalDay';
import { tr } from '@/i18n/tr';
import { NotificationSettings } from './components/NotificationSettings';
import { useSettingsStore } from './store';

const THEME_OPTIONS: Theme[] = ['light', 'dark'];

export function SettingsScreen() {
  const styles = useStyles();
  const today = useToday();
  const theme = useSettingsStore((s) => s.settings?.theme ?? 'light');
  const setTheme = useSettingsStore((s) => s.setTheme);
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

          <PostItCard color="pink" tilt={1}>
            <Text style={styles.sectionTitle}>{tr.settings.theme}</Text>
            <View style={styles.options} accessibilityRole="radiogroup">
              {THEME_OPTIONS.map((mode) => {
                const selected = mode === theme;
                return (
                  <Pressable
                    key={mode}
                    onPress={() => setTheme(mode)}
                    style={[styles.option, styles.themeOption, selected && styles.optionSelected]}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                  >
                    <Text style={styles.optionText}>{tr.settings.themes[mode].title}</Text>
                    <Text style={styles.optionHint}>{tr.settings.themes[mode].hint}</Text>
                  </Pressable>
                );
              })}
            </View>
          </PostItCard>

          <NotificationSettings />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  screen: { flex: 1, backgroundColor: t.background },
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
    backgroundColor: t.surface,
    boxShadow: t.shadows.soft,
  },
  backText: { fontSize: 30, lineHeight: 34, fontFamily: fonts.bodyHeavy, color: t.text },
  title: { fontSize: 46, lineHeight: 52, fontFamily: fonts.hand, color: t.text },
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
    boxShadow: t.shadows.card,
    transform: [{ rotate: '-3deg' }],
  },
  themeOption: { minWidth: 120, paddingVertical: 8 },
  optionText: { fontSize: 16, fontFamily: fonts.bodyHeavy, color: colors.ink },
  optionHint: { fontSize: 10, fontFamily: fonts.bodyBold, color: colors.inkSoft },
  current: { marginTop: 16, fontSize: 14, fontFamily: fonts.bodyBold, color: colors.ink },
}));
