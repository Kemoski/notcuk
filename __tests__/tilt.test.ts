import { tiltFromId } from '@/core/theme/tilt';

describe('tiltFromId', () => {
  const ids = Array.from({ length: 200 }, (_, i) => `görev-${i}-${i * 7919}`);

  it('aynı id için her zaman aynı eğimi verir', () => {
    expect(tiltFromId('abc')).toBe(tiltFromId('abc'));
  });

  it('eğim -1.5 ile +1.5 derece arasında kalır', () => {
    for (const id of ids) {
      const tilt = tiltFromId(id);
      expect(tilt).toBeGreaterThanOrEqual(-1.5);
      expect(tilt).toBeLessThanOrEqual(1.5);
    }
  });

  it("farklı id'ler farklı eğimler üretir (hepsi aynı açı değil)", () => {
    expect(new Set(ids.map(tiltFromId)).size).toBeGreaterThan(10);
  });
});
