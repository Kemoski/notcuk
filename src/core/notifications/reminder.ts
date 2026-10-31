import type { Task } from '@/core/db/schema';
import { addDays, combineDayAndTime, type DayKey } from '@/core/time/day';

/** Görev başına seçilebilen hatırlatma süreleri (dk önce). 0 = tam saatinde. */
export const REMINDER_OFFSETS = [0, 5, 15, 30, 60] as const;
export const DEFAULT_REMINDER_OFFSET = 15;
export const SNOOZE_MINUTES = 10;

const MINUTE_MS = 60_000;

/**
 * Görevin gerçek başlangıç anı. Mantıksal gün gece yarısını aşabilir:
 * gün sonu 02:00 iken 31 Ekim'in 01:00 görevi aslında 1 Kasım 01:00'dir.
 */
export function taskStartsAt(day: DayKey, time: string, dayEndTime: string): Date {
  const endHour = Number(dayEndTime.slice(0, 2));
  const afterMidnightDayEnd = endHour < 12;
  const calendarDay = afterMidnightDayEnd && time < dayEndTime ? addDays(day, 1) : day;
  return combineDayAndTime(calendarDay, time);
}

type ReminderTask = Pick<Task, 'status' | 'day' | 'time' | 'reminderOffsetMin'>;

/** Bildirimin çalacağı an; hatırlatma gerekmiyorsa null. Geçmişte kalıp kalmadığına bakmaz. */
export function reminderTriggerAt(task: ReminderTask, dayEndTime: string): Date | null {
  if (task.status !== 'pending' || task.time === null || task.reminderOffsetMin === null) {
    return null;
  }
  const start = taskStartsAt(task.day, task.time, dayEndTime);
  return new Date(start.getTime() - task.reminderOffsetMin * MINUTE_MS);
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * MINUTE_MS);
}

/** Planlanan bildirimin kimliği görevden türetilir; ayrıca saklamaya gerek kalmaz. */
export const reminderId = (taskId: string) => `task-${taskId}`;
export const snoozeId = (taskId: string) => `snooze-${taskId}`;
export const isReminderId = (id: string) => id.startsWith('task-');
