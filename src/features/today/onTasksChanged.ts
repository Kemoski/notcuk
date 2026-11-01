import { notificationService } from '@/core/notifications';
import { systemClock } from '@/core/time/clock';
import { logicalToday } from '@/core/time/logicalDay';
import { settingsRepository } from '@/features/settings/data/repository';
import { updateTodayWidget } from '@/features/widget/todayWidgetData';
import { taskRepository } from './data/repository';

/**
 * Görevler değişince güncellenmesi gereken, ekran dışındaki yerler:
 * akşam özeti bildiriminin "N görevin kaldı" metni (ve ana ekran widget'ı).
 * Hata görevi kaydetmeyi engellemez; bir sonraki açılış yeniden dener.
 */
export function onTasksChanged(): void {
  const { dayEndTime, eveningSummaryTime } = settingsRepository.get();
  const today = logicalToday(systemClock.now(), dayEndTime);
  const remaining = taskRepository.listByDay(today).filter((t) => t.status === 'pending').length;

  notificationService
    .syncEveningSummary({ summaryTime: eveningSummaryTime, today, remaining, dayEndTime })
    .catch(() => undefined);
  updateTodayWidget().catch(() => undefined);
}
