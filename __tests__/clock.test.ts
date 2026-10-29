import { fixedClock, systemClock } from '@/core/time/clock';

describe('Clock', () => {
  it('fixedClock her çağrıda aynı anı döndürür', () => {
    const at = new Date(2026, 9, 27, 23, 58);
    const clock = fixedClock(at);

    expect(clock.now().getTime()).toBe(at.getTime());
    expect(clock.now().getTime()).toBe(at.getTime());
  });

  it('fixedClock dışarıya kopya verir, iç durum değiştirilemez', () => {
    const clock = fixedClock(new Date(2026, 9, 27, 12, 0));
    clock.now().setHours(0);

    expect(clock.now().getHours()).toBe(12);
  });

  it('systemClock bir Date döndürür', () => {
    expect(systemClock.now()).toBeInstanceOf(Date);
  });
});
