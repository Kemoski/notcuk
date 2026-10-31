import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';

import { handleReminderResponse } from './reminderActions';

/**
 * Uygulama kapalıyken bildirim düğmesine basılırsa Android JS paketini arka
 * planda yükleyip bu görevi çalıştırır. Bu yüzden modül, uygulamanın giriş
 * noktasında (index.ts) her şeyden önce yüklenmelidir.
 */
export const REMINDER_ACTION_TASK = 'notcuk-reminder-action';

TaskManager.defineTask<Notifications.NotificationTaskPayload>(
  REMINDER_ACTION_TASK,
  async ({ data, error }) => {
    if (error || !data || !('actionIdentifier' in data)) return;
    await handleReminderResponse(data);
  },
);

Notifications.registerTaskAsync(REMINDER_ACTION_TASK).catch(() => undefined);
