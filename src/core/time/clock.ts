/**
 * Uygulamadaki tek zaman kaynağı. Kod hiçbir yerde doğrudan `new Date()` veya
 * `Date.now()` çağırmaz; Clock parametre olarak verilir (lint kuralıyla korunur).
 */
export interface Clock {
  now(): Date;
}

export const systemClock: Clock = {
  now: () => new Date(),
};

/** Testler için: her zaman verilen anı döndüren saat. */
export function fixedClock(at: Date): Clock {
  return { now: () => new Date(at.getTime()) };
}
