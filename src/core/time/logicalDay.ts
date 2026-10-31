import { addDays, isValidTime, toDayKey, type DayKey } from './day';

export const DEFAULT_DAY_END_TIME = '23:59';

/** Ayarlarda seçilebilen gün sonu saatleri (PLAN.md: 23:59 ya da 00:00–05:00). */
export const DAY_END_OPTIONS = ['23:59', '00:00', '01:00', '02:00', '03:00', '04:00', '05:00'];

/** Öğleden önceki bir gün sonu saati "gece kuşu" ayarıdır: o saate kadar önceki gün sürer. */
function isAfterMidnight(dayEndTime: string): boolean {
  return Number(dayEndTime.slice(0, 2)) < 12;
}

/**
 * Uygulamanın her yerde kullandığı "bugün".
 * Gün sonu 02:00 ise 01:30'da hâlâ dünkü liste "bugün" sayılır.
 * Gün sonu 23:59 (ya da 00:00) ise takvim günüyle aynıdır.
 */
export function logicalToday(now: Date, dayEndTime: string): DayKey {
  if (!isValidTime(dayEndTime)) throw new Error(`Geçersiz gün sonu saati: ${dayEndTime}`);
  const calendarDay = toDayKey(now);
  if (!isAfterMidnight(dayEndTime)) return calendarDay;

  const [h, m] = dayEndTime.split(':').map(Number);
  const minutesNow = now.getHours() * 60 + now.getMinutes();
  return minutesNow < h * 60 + m ? addDays(calendarDay, -1) : calendarDay;
}
