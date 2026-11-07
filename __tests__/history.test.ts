/**
 * @jest-environment node
 */
import { fixedClock } from '@/core/time/clock';
import {
  computeStreak,
  doneRatio,
  monthGrid,
  ratioColor,
  type DayStat,
} from '@/features/history/domain/stats';
import { createTaskRepository } from '@/features/today/data/taskRepository';
import { openTestDb, sequentialIds } from './helpers/testDb';

const stats = (...days: [string, number, number][]) =>
  new Map<string, DayStat>(days.map(([day, total, done]) => [day, { day, total, done }]));

describe('seri sayacı', () => {
  const today = '2026-11-05';

  it('üst üste tamamen yeşil günleri sayar', () => {
    const s = stats(['2026-11-02', 2, 2], ['2026-11-03', 1, 1], ['2026-11-04', 3, 3]);
    expect(computeStreak(s, today)).toBe(3);
  });

  it('bugün bitince bugünü de sayar; bitmediyse seriyi bozmaz', () => {
    const base: [string, number, number][] = [
      ['2026-11-03', 1, 1],
      ['2026-11-04', 2, 2],
    ];
    expect(computeStreak(stats(...base, [today, 2, 2]), today)).toBe(3);
    expect(computeStreak(stats(...base, [today, 2, 1]), today)).toBe(2);
  });

  it('kırmızılı ya da görevsiz bir gün seriyi keser', () => {
    expect(computeStreak(stats(['2026-11-03', 1, 1], ['2026-11-04', 2, 1]), today)).toBe(0);
    expect(computeStreak(stats(['2026-11-02', 1, 1], ['2026-11-04', 1, 1]), today)).toBe(1);
  });
});

describe('takvim', () => {
  it('oranı ve noktanın rengini hesaplar', () => {
    expect(doneRatio(undefined)).toBeNull();
    expect(doneRatio({ day: 'x', total: 4, done: 1 })).toBe(0.25);
    expect(ratioColor(0)).toBe('#e5484d');
    expect(ratioColor(1)).toBe('#2e9e4f');
    expect(ratioColor(0.5)).toBe('#f5a524');
  });

  it('ayı Pazartesi başlayan haftalara böler', () => {
    // Kasım 2026: 1 Kasım Pazar → ilk haftada 6 boş hücre.
    const weeks = monthGrid(2026, 10);
    expect(weeks[0]).toEqual([null, null, null, null, null, null, '2026-11-01']);
    expect(weeks.flat().filter(Boolean)).toHaveLength(30);
    expect(weeks.every((w) => w.length === 7)).toBe(true);
  });

  it('günlük istatistik sorgusu toplam ve yapılanı sayar', () => {
    const { db } = openTestDb();
    const repo = createTaskRepository(db, {
      clock: fixedClock(new Date(2026, 10, 5, 9, 0)),
      newId: sequentialIds(),
    });
    const base = {
      note: null,
      time: null,
      reminderOffsetMin: null,
      color: 'yellow' as const,
      sticker: null,
    };
    const a = repo.create({ ...base, title: 'A', day: '2026-11-05' });
    repo.create({ ...base, title: 'B', day: '2026-11-05' });
    repo.create({ ...base, title: 'C', day: '2026-11-06' });
    repo.check(a.id, '2026-11-05');

    const rows = repo.dayStatsQuery().all();
    expect(rows).toEqual(
      expect.arrayContaining([
        { day: '2026-11-05', total: 2, done: 1 },
        { day: '2026-11-06', total: 1, done: 0 },
      ]),
    );
  });
});
