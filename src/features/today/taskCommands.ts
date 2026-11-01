import { notificationService } from '@/core/notifications';
import type { Task } from '@/core/db/schema';
import type { DayKey } from '@/core/time/day';
import { settingsRepository } from '@/features/settings/data/repository';
import { taskRepository } from './data/repository';
import type { TaskInput } from './domain/task';
import { onTasksChanged } from './onTasksChanged';

/**
 * Görev değişiklikleri buradan geçer: veritabanı + bildirim senkronu birlikte.
 * Ekranlar, bildirim düğmeleri ve arka plan görevi aynı yolu kullanır.
 */

const dayEndTime = () => settingsRepository.get().dayEndTime;

/** Bildirim hatası görevi kaydetmeyi engellemez; açılıştaki resync düzeltir. */
function sync(task: Task): Task {
  notificationService.syncTask(task, dayEndTime()).catch(() => undefined);
  onTasksChanged();
  return task;
}

export const taskCommands = {
  create: (input: TaskInput) => sync(taskRepository.create(input)),
  update: (id: string, input: TaskInput) => sync(taskRepository.update(id, input)),
  check: (id: string, today: DayKey) => sync(taskRepository.check(id, today)),
  uncheck: (id: string, today: DayKey) => sync(taskRepository.uncheck(id, today)),
  carry: (id: string, today: DayKey) => sync(taskRepository.carryToToday(id, today)),
  restore: (task: Task) => {
    taskRepository.restore(task);
    sync(task);
  },
  remove: (id: string) => {
    const removed = taskRepository.remove(id);
    notificationService.cancelTask(id).catch(() => undefined);
    onTasksChanged();
    return removed;
  },

  /** Gün sonundan sonra: kaçırılanların bildirimlerini iptal et, kalanları yeniden kur. */
  async resyncReminders(today: DayKey, missedIds: readonly string[]): Promise<void> {
    await Promise.all(missedIds.map((id) => notificationService.cancelTask(id)));
    await notificationService.resyncAll(taskRepository.listUpcomingReminders(today), dayEndTime());
    onTasksChanged();
  },
};
