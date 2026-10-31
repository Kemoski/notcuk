import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { PaperBackground } from '@/core/components/PaperBackground';
import { PostItCard } from '@/core/components/PostItCard';
import { requestNotificationPermission } from '@/core/notifications/permissions';
import { colors } from '@/core/theme/colors';
import { makeStyles } from '@/core/theme/theme';
import { fonts } from '@/core/theme/typography';
import { tr } from '@/i18n/tr';

/** Sistem izninden önceki kısa açıklama (PLAN.md: ilk saatli görev eklenirken). */
export function NotificationPermissionScreen() {
  const styles = useStyles();
  const allow = async () => {
    // Reddedilse de uygulama çalışmaya devam eder; ayarlarda uyarı görünür.
    await requestNotificationPermission().catch(() => false);
    router.back();
  };

  return (
    <View style={styles.sheet}>
      <PaperBackground />
      <View style={styles.content}>
        <PostItCard color="yellow" tilt={-2} contentStyle={styles.note}>
          <Text style={styles.bell}>🔔</Text>
          <Text style={styles.title} accessibilityRole="header">
            {tr.notifications.permissionTitle}
          </Text>
          <Text style={styles.body}>{tr.notifications.permissionBody}</Text>
        </PostItCard>

        <View style={styles.actions}>
          <Pressable onPress={() => router.back()} style={styles.later} accessibilityRole="button">
            <Text style={styles.laterText}>{tr.notifications.permissionLater}</Text>
          </Pressable>
          <Pressable onPress={allow} style={styles.allow} accessibilityRole="button">
            <Text style={styles.allowText}>{tr.notifications.permissionAllow}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  sheet: { flex: 1, backgroundColor: t.background },
  content: { padding: 24, paddingTop: 32, gap: 24 },
  note: { paddingVertical: 24 },
  bell: { fontSize: 34 },
  title: { marginTop: 8, fontSize: 34, lineHeight: 38, fontFamily: fonts.hand, color: colors.ink },
  body: { marginTop: 8, fontSize: 15, lineHeight: 22, fontFamily: fonts.body, color: colors.ink },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 8 },
  later: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 18 },
  laterText: { fontSize: 16, fontFamily: fonts.bodyBold, color: t.textSoft },
  allow: {
    minHeight: 52,
    justifyContent: 'center',
    paddingHorizontal: 32,
    borderRadius: 26,
    backgroundColor: t.primary,
    boxShadow: t.shadows.card,
  },
  allowText: { fontSize: 16, fontFamily: fonts.bodyHeavy, color: t.onPrimary },
}));
