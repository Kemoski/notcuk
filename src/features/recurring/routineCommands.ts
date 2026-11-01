import { notificationService } from '@/core/notifications';
import type { Task } from '@/core/db/schema';
import type { DayKey } from '@/core/time/day';
import { settingsRepository } from '@/features/settings/data/repository';
import { onTasksChanged } from '@/features/today/onTasksChanged';
import { templateRepository } from './data/repository';
import type { RoutineInput } from './domain/recurrence';

/** Yeni üretilen görevlerin hatırlatmalarını kurar. */
function scheduleCreated(created: readonly Task[]): void {
  const dayEndTime = settingsRepository.get().dayEndTime;
  for (const task of created) {
    notificationService.syncTask(task, dayEndTime).catch(() => undefined);
  }
  if (created.length > 0) onTasksChanged();
}

/**
 * Rutin değişiklikleri. Bugüne uyan yeni bir rutin, uygulamanın yeniden
 * açılmasını beklemeden bugünün listesine de düşer.
 */
export const routineCommands = {
  create(input: RoutineInput, today: DayKey) {
    const template = templateRepository.create(input, today);
    scheduleCreated(templateRepository.generateForDay(today));
    return template;
  },
  update(id: string, input: RoutineInput, today: DayKey) {
    const template = templateRepository.update(id, input);
    scheduleCreated(templateRepository.generateForDay(today));
    return template;
  },
  remove: (id: string) => templateRepository.remove(id),

  /** Açılışta ve gün değişiminde: bugünün rutin görevlerini (bir kez) üret. */
  generateToday: (today: DayKey) => templateRepository.generateForDay(today),
};
