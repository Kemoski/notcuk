import { addDays, toDayKey, type DayKey } from '@/core/time/day';

export interface DayStat {
  day: DayKey;
  total: number;
  done: number;
}

/** Günün yeşil oranı (0–1); görev yoksa null. */
export function doneRatio(stat: DayStat | undefined): number | null {
  if (!stat || stat.total === 0) return null;
  return stat.done / stat.total;
}

/** Tamamen yeşil gün: en az bir görev var ve hepsi yapılmış. */
export function isPerfectDay(stat: DayStat | undefined): boolean {
  return !!stat && stat.total > 0 && stat.done === stat.total;
}

/**
 * Üst üste tamamen yeşil gün sayısı. Bugün henüz bitmediyse seri bozulmaz;
 * dünden geriye sayılır. Görevsiz bir gün seriyi keser.
 */
export function computeStreak(stats: ReadonlyMap<DayKey, DayStat>, today: DayKey): number {
  let day = isPerfectDay(stats.get(today)) ? today : addDays(today, -1);
  let streak = 0;
  while (isPerfectDay(stats.get(day))) {
    streak++;
    day = addDays(day, -1);
  }
  return streak;
}

const RED = [0xe5, 0x48, 0x4d];
const AMBER = [0xf5, 0xa5, 0x24];
const GREEN = [0x2e, 0x9e, 0x4f];

const mix = (a: number[], b: number[], t: number) =>
  a.map((c, i) => Math.round(c + (b[i] - c) * t));

/**
 * Kırmızıdan (0) kehribar sarısından (0.5) geçerek yeşile (1) giden nokta rengi.
 * Doğrudan kırmızı→yeşil karışımı ortada çamurlu kahverengi veriyordu.
 */
export function ratioColor(ratio: number): string {
  const r = Math.min(Math.max(ratio, 0), 1);
  const rgb = r < 0.5 ? mix(RED, AMBER, r * 2) : mix(AMBER, GREEN, (r - 0.5) * 2);
  return `#${rgb.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

/**
 * Ay görünümü: Pazartesi ile başlayan haftalar; ay dışındaki hücreler null.
 * `month` 0 tabanlıdır (0 = Ocak).
 */
export function monthGrid(year: number, month: number): (DayKey | null)[][] {
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const leading = (first.getDay() + 6) % 7; // Pazartesi = 0

  const cells: (DayKey | null)[] = Array.from({ length: leading }, () => null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(toDayKey(new Date(year, month, d)));
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: (DayKey | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}
