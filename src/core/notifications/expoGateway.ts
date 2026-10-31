import * as Notifications from 'expo-notifications';
import { AndroidImportance, AndroidNotificationVisibility } from 'expo-notifications';
import { Platform } from 'react-native';

import type { NotificationGateway } from './notificationService';

export const REMINDER_CHANNEL_ID = 'task-reminders';
export const REMINDER_CATEGORY_ID = 'task-reminder';
export const ACTION_DONE = 'done';
export const ACTION_SNOOZE = 'snooze';

export interface ReminderSetupTexts {
  channelName: string;
  doneAction: string;
  snoozeAction: string;
}

/** Android kanalı ve "Yaptım" / "10 dk ertele" düğmeli kategori. Her açılışta güvenle tekrarlanır. */
export async function setupReminderChannel(texts: ReminderSetupTexts): Promise<void> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
      name: texts.channelName,
      importance: AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 150, 250],
      lockscreenVisibility: AndroidNotificationVisibility.PUBLIC,
    });
  }
  await Notifications.setNotificationCategoryAsync(REMINDER_CATEGORY_ID, [
    {
      identifier: ACTION_DONE,
      buttonTitle: texts.doneAction,
      options: { opensAppToForeground: false },
    },
    {
      identifier: ACTION_SNOOZE,
      buttonTitle: texts.snoozeAction,
      options: { opensAppToForeground: false },
    },
  ]);
}

export const expoGateway: NotificationGateway = {
  async schedule({ id, taskId, title, body, date }) {
    await Notifications.scheduleNotificationAsync({
      identifier: id,
      content: {
        title,
        body,
        data: { taskId },
        categoryIdentifier: REMINDER_CATEGORY_ID,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date,
        channelId: REMINDER_CHANNEL_ID,
      },
    });
  },
  async cancel(id) {
    await Notifications.cancelScheduledNotificationAsync(id);
  },
  async scheduledIds() {
    const all = await Notifications.getAllScheduledNotificationsAsync();
    return all.map((n) => n.identifier);
  },
};
