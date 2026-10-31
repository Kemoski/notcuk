import * as Notifications from 'expo-notifications';

import { ACTION_DONE, ACTION_SNOOZE } from '@/core/notifications/expoGateway';
import { notificationService } from '@/core/notifications';
import { systemClock } from '@/core/time/clock';
import { logicalToday } from '@/core/time/logicalDay';
import { settingsRepository } from '@/features/settings/data/repository';
import { taskRepository } from './data/repository';
import { InvalidTransitionError } from './domain/statusMachine';
import { taskCommands } from './taskCommands';

/**
 * Bildirimdeki "Yaptım ✓" / "10 dk ertele" düğmeleri. Uygulama açıkken
 * yanıt dinleyicisinden, kapalıyken arka plan görevinden çağrılır; aynı yanıt
 * iki kez gelse de sonuç değişmez.
 */
export async function handleReminderResponse(
  response: Notifications.NotificationResponse,
): Promise<void> {
  const { actionIdentifier, notification } = response;
  if (actionIdentifier !== ACTION_DONE && actionIdentifier !== ACTION_SNOOZE) return;

  const taskId = notification.request.content.data?.taskId;
  if (typeof taskId !== 'string') return;
  const task = taskRepository.getById(taskId);

  if (task && actionIdentifier === ACTION_DONE) {
    const today = logicalToday(systemClock.now(), settingsRepository.get().dayEndTime);
    try {
      taskCommands.check(task.id, today);
    } catch (e) {
      // Zaten yapılmış ya da gün bitmiş: yapacak bir şey yok.
      if (!(e instanceof InvalidTransitionError)) throw e;
    }
  }
  if (task && actionIdentifier === ACTION_SNOOZE) {
    await notificationService.snooze(task);
  }

  await Notifications.dismissNotificationAsync(notification.request.identifier).catch(
    () => undefined,
  );
}
