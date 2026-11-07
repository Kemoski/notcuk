import {
  addDays,
  combineDayAndTime,
  dayDiff,
  formatDayChip,
  formatDayTitle,
  fromDayKey,
  isDayKey,
  isPastDay,
  isValidTime,
  toDayKey,
} from '@/core/time/day';

describe('gün anahtarı', () => {
  it('yerel tarihi YYYY-MM-DD yapar ve geri çevirir', () => {
    const date = new Date(2026, 9, 31, 23, 59);
    expect(toDayKey(date)).toBe('2026-10-31');
    expect(fromDayKey('2026-10-31').getTime()).toBe(new Date(2026, 9, 31).getTime());
  });

  it('dışarıdan gelen değerin gerçek bir gün olup olmadığını anlar', () => {
    expect(isDayKey('2026-11-07')).toBe(true);
    expect(isDayKey('2026-02-30')).toBe(false);
    expect(isDayKey('2026-13-01')).toBe(false);
    expect(isDayKey('abc')).toBe(false);
    expect(isDayKey(['2026-11-07'])).toBe(false);
    expect(isDayKey(undefined)).toBe(false);
  });

  it('geçersiz anahtarda hata verir', () => {
    expect(() => fromDayKey('31.10.2026')).toThrow();
  });

  it('ay ve yıl sınırında gün ekler', () => {
    expect(addDays('2026-10-31', 1)).toBe('2026-11-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('geçmiş günü ayırt eder', () => {
    expect(isPastDay('2026-10-30', '2026-10-31')).toBe(true);
    expect(isPastDay('2026-10-31', '2026-10-31')).toBe(false);
    expect(isPastDay('2026-11-01', '2026-10-31')).toBe(false);
  });

  it('gün farkını hesaplar', () => {
    expect(dayDiff('2026-11-02', '2026-10-31')).toBe(2);
    expect(dayDiff('2026-10-30', '2026-10-31')).toBe(-1);
  });
});

describe('gün başlığı', () => {
  const today = '2026-10-31';

  it('yakın günler için kelime kullanır', () => {
    expect(formatDayTitle(today, today)).toBe('Bugün');
    expect(formatDayTitle('2026-11-01', today)).toBe('Yarın');
    expect(formatDayTitle('2026-10-30', today)).toBe('Dün');
  });

  it('diğer günleri Türkçe yazar', () => {
    expect(formatDayTitle('2026-11-03', today)).toBe('3 Kasım Salı');
  });

  it('şerit hücresi kısa gün adı ve numarası verir', () => {
    expect(formatDayChip('2026-10-31')).toEqual({ weekday: 'Ct', dayOfMonth: '31' });
  });
});

describe('saat', () => {
  it('HH:mm biçimini doğrular', () => {
    expect(isValidTime('00:00')).toBe(true);
    expect(isValidTime('23:59')).toBe(true);
    expect(isValidTime('24:00')).toBe(false);
    expect(isValidTime('9:30')).toBe(false);
  });

  it('gün ve saati birleştirir', () => {
    expect(combineDayAndTime('2026-10-31', '14:30').getTime()).toBe(
      new Date(2026, 9, 31, 14, 30).getTime(),
    );
  });
});
