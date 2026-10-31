import type { Task, TaskStatus } from '@/core/db/schema';
import { isPastDay, type DayKey } from '@/core/time/day';

/**
 * Görev durum makinesi (PLAN.md "Görev durum makinesi").
 *
 *   pending --check-->   done      (gün bitmeden)
 *   done    --uncheck--> pending   (gün bitmeden; sonra kesinleşir)
 *   pending --miss-->    missed    (yalnızca gün sonu; DayBoundaryService yapar)
 *   missed  --carry-->   (missed kalır, bugüne yeni pending kopya açılır)
 *
 * missed hiçbir zaman done ya da pending olmaz.
 */
export type TaskEvent = 'check' | 'uncheck' | 'miss' | 'carry';

export class InvalidTransitionError extends Error {
  constructor(
    readonly event: TaskEvent,
    readonly from: TaskStatus,
  ) {
    super(`Geçersiz durum geçişi: ${from} --${event}-->`);
    this.name = 'InvalidTransitionError';
  }
}

type TaskState = Pick<Task, 'status' | 'day'>;

/** Olayın sonundaki durumu döndürür; izin verilmeyen geçişte hata fırlatır. */
export function transition(task: TaskState, event: TaskEvent, today: DayKey): TaskStatus {
  const dayOver = isPastDay(task.day, today);

  switch (event) {
    case 'check':
      if (task.status === 'pending' && !dayOver) return 'done';
      break;
    case 'uncheck':
      if (task.status === 'done' && !dayOver) return 'pending';
      break;
    case 'miss':
      if (task.status === 'pending' && dayOver) return 'missed';
      break;
    case 'carry':
      if (task.status === 'missed') return 'missed';
      break;
  }
  throw new InvalidTransitionError(event, task.status);
}

export function can(task: TaskState, event: TaskEvent, today: DayKey): boolean {
  try {
    transition(task, event, today);
    return true;
  } catch (e) {
    if (e instanceof InvalidTransitionError) return false;
    throw e;
  }
}
