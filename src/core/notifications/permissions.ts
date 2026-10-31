import * as Notifications from 'expo-notifications';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

export interface ReminderPermissions {
  /** Android 13+ POST_NOTIFICATIONS. */
  notifications: 'granted' | 'denied' | 'undetermined';
  /** Dakikası dakikasına zamanlama; yoksa bildirim yaklaşık zamanda gelir. */
  exactAlarms: boolean;
}

export async function getReminderPermissions(): Promise<ReminderPermissions> {
  const [notifications, exact] = await Promise.all([
    Notifications.getPermissionsAsync(),
    Notifications.getExactAlarmPermissionsAsync(),
  ]);
  return { notifications: notifications.status, exactAlarms: exact.granted };
}

export async function requestNotificationPermission(): Promise<boolean> {
  const { granted } = await Notifications.requestPermissionsAsync();
  return granted;
}

/** Sistem ayarlarına gider; kullanıcı dönünce sonuç alınır. */
export async function requestExactAlarmPermission(): Promise<boolean> {
  const { granted } = await Notifications.requestExactAlarmPermissionsAsync();
  return granted;
}

/** İzin durumunu okur; kullanıcı sistem ayarlarından dönünce tazeler. */
export function useReminderPermissions() {
  const [permissions, setPermissions] = useState<ReminderPermissions | null>(null);
  const refresh = useCallback(() => {
    getReminderPermissions()
      .then(setPermissions)
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    refresh();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && refresh());
    return () => sub.remove();
  }, [refresh]);

  return { permissions, refresh };
}
