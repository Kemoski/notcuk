import { logicalToday } from '@/core/time/logicalDay';

const at = (d: number, h: number, m: number) => new Date(2026, 9, d, h, m);

describe('logicalToday', () => {
  it('gün sonu 23:59 iken takvim günüyle aynıdır', () => {
    expect(logicalToday(at(30, 23, 58), '23:59')).toBe('2026-10-30');
    expect(logicalToday(at(30, 23, 59), '23:59')).toBe('2026-10-30');
    expect(logicalToday(at(31, 0, 1), '23:59')).toBe('2026-10-31');
  });

  it('gün sonu 00:00 iken de gece yarısında yeni gün başlar', () => {
    expect(logicalToday(at(30, 23, 59), '00:00')).toBe('2026-10-30');
    expect(logicalToday(at(31, 0, 0), '00:00')).toBe('2026-10-31');
  });

  it('gün sonu 02:00 iken 01:30 hâlâ önceki güne sayılır', () => {
    expect(logicalToday(at(31, 1, 30), '02:00')).toBe('2026-10-30');
    expect(logicalToday(at(31, 1, 59), '02:00')).toBe('2026-10-30');
    expect(logicalToday(at(31, 2, 0), '02:00')).toBe('2026-10-31');
    expect(logicalToday(at(30, 23, 30), '02:00')).toBe('2026-10-30');
  });

  it('ay başında önceki aya döner', () => {
    expect(logicalToday(new Date(2026, 10, 1, 4, 0), '05:00')).toBe('2026-10-31');
  });

  it('geçersiz saati reddeder', () => {
    expect(() => logicalToday(at(31, 12, 0), '25:00')).toThrow();
  });
});
