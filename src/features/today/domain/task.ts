import type { Task, TaskColor } from '@/core/db/schema';
import { isStickerKey, type StickerKey } from '@/core/stickers';
import { isValidTime, type DayKey } from '@/core/time/day';

export const TITLE_MAX_LENGTH = 80;

/** Düzenleyicideki formun ham hali. */
export interface TaskDraft {
  title: string;
  note: string;
  day: DayKey;
  time: string | null;
  /** Kaç dk önce hatırlatılsın; null = bildirim yok. Saat yoksa yok sayılır. */
  reminderOffsetMin: number | null;
  color: TaskColor;
  sticker: StickerKey | null;
}

/** Repository'ye verilen, doğrulanmış girdi. */
export interface TaskInput {
  title: string;
  note: string | null;
  day: DayKey;
  time: string | null;
  reminderOffsetMin: number | null;
  color: TaskColor;
  sticker: StickerKey | null;
}

export type DraftError = 'titleRequired' | 'titleTooLong' | 'invalidTime';

export type DraftResult = { ok: true; input: TaskInput } | { ok: false; error: DraftError };

export function validateDraft(draft: TaskDraft): DraftResult {
  const title = draft.title.trim();
  if (title.length === 0) return { ok: false, error: 'titleRequired' };
  if (title.length > TITLE_MAX_LENGTH) return { ok: false, error: 'titleTooLong' };
  if (draft.time !== null && !isValidTime(draft.time)) return { ok: false, error: 'invalidTime' };

  const note = draft.note.trim();
  return {
    ok: true,
    input: {
      title,
      note: note.length > 0 ? note : null,
      day: draft.day,
      time: draft.time,
      reminderOffsetMin: draft.time === null ? null : draft.reminderOffsetMin,
      color: draft.color,
      sticker: isStickerKey(draft.sticker) ? draft.sticker : null,
    },
  };
}

export function draftFromTask(task: Task): TaskDraft {
  return {
    title: task.title,
    note: task.note ?? '',
    day: task.day,
    time: task.time,
    reminderOffsetMin: task.reminderOffsetMin,
    color: task.color,
    sticker: isStickerKey(task.sticker) ? task.sticker : null,
  };
}

/**
 * Liste düzeni: saatli görevler saate göre en üstte (sürüklenemez),
 * saatsiz görevler altta elle verilen sıraya göre.
 */
export function splitForDisplay(dayTasks: readonly Task[]): { timed: Task[]; untimed: Task[] } {
  const timed = dayTasks
    .filter((t) => t.time !== null)
    .sort((a, b) => a.time!.localeCompare(b.time!) || a.sortOrder - b.sortOrder);
  const untimed = dayTasks.filter((t) => t.time === null).sort((a, b) => a.sortOrder - b.sortOrder);
  return { timed, untimed };
}
