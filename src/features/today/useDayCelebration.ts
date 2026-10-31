import { useEffect, useRef, useState } from 'react';

import type { DayKey } from '@/core/time/day';

/**
 * Gün tamamlandığı anda (aynı günde "tamamı yapılmadı" → "tamamı yapıldı")
 * yeni bir konfeti patlaması numarası verir. Ekran açıldığında zaten bitmişse
 * ya da başka bir günden geçilince patlamaz.
 */
export function useDayCelebration(day: DayKey, allDone: boolean): number {
  const [burst, setBurst] = useState(0);
  const previous = useRef<{ day: DayKey; allDone: boolean } | null>(null);

  useEffect(() => {
    const prev = previous.current;
    previous.current = { day, allDone };
    if (prev && prev.day === day && !prev.allDone && allDone) {
      setBurst((b) => b + 1);
    }
  }, [day, allDone]);

  return burst;
}
