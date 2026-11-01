import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { PostItCard } from '@/core/components/PostItCard';
import {
  requestExactAlarmPermission,
  requestNotificationPermission,
  useReminderPermissions,
} from '@/core/notifications/permissions';
import { colors } from '@/core/theme/colors';
import { fonts } from '@/core/theme/typography';
import { tr } from '@/i18n/tr';
import { EveningSummarySetting } from './EveningSummarySetting';

const BATTERY_SETTINGS = 'android.settings.IGNORE_BATTERY_OPTIMIZATION_SETTINGS';

/** Bildirim izni, kesin zamanlama uyarısı ve pil optimizasyonu yardımı. */
export function NotificationSettings() {
  const { permissions, refresh } = useReminderPermissions();
  if (!permissions) return null;

  const status = permissions.notifications;
  const openBatterySettings = () =>
    Linking.sendIntent(BATTERY_SETTINGS).catch(() => Linking.openSettings());

  return (
    <PostItCard color="green" tilt={1}>
      <Text style={styles.sectionTitle}>{tr.settings.notifications}</Text>

      <Row
        ok={status === 'granted'}
        text={
          status === 'granted'
            ? tr.settings.notificationsOn
            : status === 'denied'
              ? tr.settings.notificationsOff
              : tr.settings.notificationsAsk
        }
        action={
          status === 'denied'
            ? { label: tr.settings.openSystemSettings, onPress: () => Linking.openSettings() }
            : status === 'undetermined'
              ? {
                  label: tr.settings.allow,
                  onPress: () => requestNotificationPermission().finally(refresh),
                }
              : undefined
        }
      />

      {status === 'granted' && !permissions.exactAlarms && (
        <Row
          ok={false}
          text={tr.settings.exactOff}
          action={{
            label: tr.settings.allow,
            onPress: () => requestExactAlarmPermission().finally(refresh),
          }}
        />
      )}

      <View style={styles.divider} />
      <EveningSummarySetting />

      <View style={styles.divider} />
      <Text style={styles.subTitle}>{tr.settings.batteryTitle}</Text>
      <Text style={styles.help}>{tr.settings.batteryHelp}</Text>
      <Pressable onPress={openBatterySettings} style={styles.button} accessibilityRole="button">
        <Text style={styles.buttonText}>{tr.settings.batteryButton}</Text>
      </Pressable>
    </PostItCard>
  );
}

function Row({
  ok,
  text,
  action,
}: {
  ok: boolean;
  text: string;
  action?: { label: string; onPress: () => void };
}) {
  return (
    <View style={styles.row}>
      <Text style={[styles.mark, { color: ok ? colors.done : colors.missed }]}>
        {ok ? '✓' : '!'}
      </Text>
      <Text style={styles.rowText}>{text}</Text>
      {action && (
        <Pressable onPress={action.onPress} style={styles.button} accessibilityRole="button">
          <Text style={styles.buttonText}>{action.label}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { fontSize: 30, lineHeight: 34, fontFamily: fonts.hand, color: colors.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  mark: { width: 18, fontSize: 18, fontFamily: fonts.bodyHeavy },
  rowText: { flex: 1, fontSize: 14, lineHeight: 20, fontFamily: fonts.bodyBold, color: colors.ink },
  divider: { height: 1, marginVertical: 16, backgroundColor: colors.hairline },
  subTitle: { fontSize: 15, fontFamily: fonts.bodyHeavy, color: colors.ink },
  help: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: fonts.body,
    color: colors.inkSoft,
  },
  button: {
    alignSelf: 'flex-start',
    minHeight: 40,
    justifyContent: 'center',
    marginTop: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: colors.ink,
  },
  buttonText: { fontSize: 14, fontFamily: fonts.bodyHeavy, color: colors.postIt.yellow },
});
