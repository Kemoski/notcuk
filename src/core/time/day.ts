import { addDays as addDaysToDate, differenceInCalendarDays, format } from 'date-fns';
import { tr as trLocale } from 'date-fns/locale';

/** Gün anahtarı: yerel saate göre YYYY-MM-DD. */
export type DayKey = string;

const DAY_KEY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function toDayKey(date: Date): DayKey {
  return format(date, 'yyyy-MM-dd');
}

/** Gün anahtarını o günün yerel gece yarısına çevirir. */
export function fromDayKey(key: DayKey): Date {
  const m = DAY_KEY_RE.exec(key);
  if (!m) throw new Error(`Geçersiz gün anahtarı: ${key}`);
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

/**
 * Dışarıdan gelen değer (bağlantı parametresi, yedek dosyası) gerçek bir gün mü?
 * Biçim yetmez: 2026-13-45 gibi takvimde olmayan günler de reddedilir.
 */
export function isDayKey(value: unknown): value is DayKey {
  if (typeof value !== 'string' || !DAY_KEY_RE.test(value)) return false;
  return toDayKey(fromDayKey(value)) === value;
}

export function addDays(key: DayKey, amount: number): DayKey {
  return toDayKey(addDaysToDate(fromDayKey(key), amount));
}

export function dayDiff(a: DayKey, b: DayKey): number {
  return differenceInCalendarDays(fromDayKey(a), fromDayKey(b));
}

/** Geçmiş günler salt okunurdur: görev eklenmez, düzenlenmez. */
export function isPastDay(day: DayKey, today: DayKey): boolean {
  return dayDiff(day, today) < 0;
}

/** Tam tarih: "31 Ekim Cumartesi". */
export function formatDayLong(key: DayKey): string {
  return format(fromDayKey(key), 'd MMMM EEEE', { locale: trLocale });
}

/** Başlıklar için: "Bugün", "Yarın", "Dün" ya da "31 Ekim Cuma". */
export function formatDayTitle(key: DayKey, today: DayKey): string {
  switch (dayDiff(key, today)) {
    case 0:
      return 'Bugün';
    case 1:
      return 'Yarın';
    case -1:
      return 'Dün';
    default:
      return formatDayLong(key);
  }
}

/** Tarih şeridi hücresi için kısa gün adı ve gün numarası ("Cum", "31"). */
export function formatDayChip(key: DayKey): { weekday: string; dayOfMonth: string } {
  const date = fromDayKey(key);
  return {
    weekday: format(date, 'EEEEEE', { locale: trLocale }),
    dayOfMonth: format(date, 'd'),
  };
}

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidTime(value: string): boolean {
  return TIME_RE.test(value);
}

export function toTimeString(date: Date): string {
  return format(date, 'HH:mm');
}

/** Gün + saat bilgisini yerel Date'e çevirir (saat seçicinin başlangıç değeri için). */
export function combineDayAndTime(day: DayKey, time: string): Date {
  const date = fromDayKey(day);
  const [h, m] = time.split(':').map(Number);
  date.setHours(h, m, 0, 0);
  return date;
}
