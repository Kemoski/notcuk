import type { RecurrenceRule, RecurringTemplate, TaskColor } from '@/core/db/schema';
import { isStickerKey, type StickerKey } from '@/core/stickers';
import { fromDayKey, isValidTime, type DayKey } from '@/core/time/day';
import { TITLE_MAX_LENGTH } from '@/features/today/domain/task';

/** ISO hafta günü: 1 = Pazartesi … 7 = Pazar. */
export type IsoWeekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export const ISO_WEEKDAYS: readonly IsoWeekday[] = [1, 2, 3, 4, 5, 6, 7];
const WORKDAYS: readonly IsoWeekday[] = [1, 2, 3, 4, 5];

export function isoWeekday(day: DayKey): IsoWeekday {
  const js = fromDayKey(day).getDay(); // 0 = Pazar
  return (js === 0 ? 7 : js) as IsoWeekday;
}

export function parseWeekdays(value: string | null): IsoWeekday[] {
  if (!value) return [];
  const days = value
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n): n is IsoWeekday => Number.isInteger(n) && n >= 1 && n <= 7);
  return [...new Set(days)].sort((a, b) => a - b);
}

export function formatWeekdays(days: readonly IsoWeekday[]): string {
  return [...new Set(days)].sort((a, b) => a - b).join(',');
}

type RuleFields = Pick<RecurringTemplate, 'rule' | 'weekdays' | 'startDay' | 'endDay' | 'isActive'>;

/** Şablon verilen günde görev üretmeli mi? */
export function appliesOn(template: RuleFields, day: DayKey): boolean {
  if (!template.isActive) return false;
  if (day < template.startDay) return false;
  if (template.endDay !== null && day > template.endDay) return false;

  const weekday = isoWeekday(day);
  switch (template.rule) {
    case 'daily':
      return true;
    case 'weekdays':
      return WORKDAYS.includes(weekday);
    case 'custom':
      return parseWeekdays(template.weekdays).includes(weekday);
  }
}

/** Rutin düzenleyicisinin ham hali. */
export interface RoutineDraft {
  title: string;
  note: string;
  time: string | null;
  reminderOffsetMin: number | null;
  color: TaskColor;
  sticker: StickerKey | null;
  rule: RecurrenceRule;
  weekdays: IsoWeekday[];
}

export interface RoutineInput {
  title: string;
  note: string | null;
  time: string | null;
  reminderOffsetMin: number | null;
  color: TaskColor;
  sticker: StickerKey | null;
  rule: RecurrenceRule;
  weekdays: string | null;
}

export type RoutineError = 'titleRequired' | 'titleTooLong' | 'invalidTime' | 'noWeekdays';

export function validateRoutine(
  draft: RoutineDraft,
): { ok: true; input: RoutineInput } | { ok: false; error: RoutineError } {
  const title = draft.title.trim();
  if (title.length === 0) return { ok: false, error: 'titleRequired' };
  if (title.length > TITLE_MAX_LENGTH) return { ok: false, error: 'titleTooLong' };
  if (draft.time !== null && !isValidTime(draft.time)) return { ok: false, error: 'invalidTime' };
  if (draft.rule === 'custom' && draft.weekdays.length === 0) {
    return { ok: false, error: 'noWeekdays' };
  }
  const note = draft.note.trim();
  return {
    ok: true,
    input: {
      title,
      note: note.length > 0 ? note : null,
      time: draft.time,
      reminderOffsetMin: draft.time === null ? null : draft.reminderOffsetMin,
      color: draft.color,
      sticker: isStickerKey(draft.sticker) ? draft.sticker : null,
      rule: draft.rule,
      weekdays: draft.rule === 'custom' ? formatWeekdays(draft.weekdays) : null,
    },
  };
}

export function draftFromTemplate(t: RecurringTemplate): RoutineDraft {
  return {
    title: t.title,
    note: t.note ?? '',
    time: t.time,
    reminderOffsetMin: t.reminderOffsetMin,
    color: t.color,
    sticker: isStickerKey(t.sticker) ? t.sticker : null,
    rule: t.rule,
    weekdays: parseWeekdays(t.weekdays),
  };
}
