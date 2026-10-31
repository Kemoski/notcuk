import { and, eq, inArray, lt } from 'drizzle-orm';

import { settings, tasks } from '@/core/db/schema';
import type { AppDb } from '@/core/db/types';
import type { Clock } from './clock';
import type { DayKey } from './day';
import { logicalToday } from './logicalDay';

export interface RolloverResult {
  today: DayKey;
  /** Bu çalıştırmada kaçırıldı yapılan görevler (bildirimleri iptal edilecek). */
  missedIds: string[];
}

/**
 * Gün sonunu işler: mantıksal bugünden önceki tüm `pending` görevleri tek
 * transaction'da `missed` yapar ve `last_rollover_day`'i günceller.
 * Aynı gün içinde tekrar çalışması sonucu değiştirmez. Arka planda çalışan
 * bir iş yoktur; uygulama açılınca ve ön plana gelince çağrılır.
 */
export function createDayBoundaryService(db: AppDb, clock: Clock) {
  return {
    rollover(dayEndTime: string): RolloverResult {
      const today = logicalToday(clock.now(), dayEndTime);
      const missedIds = db.transaction((tx) => {
        const ids = tx
          .select({ id: tasks.id })
          .from(tasks)
          .where(and(eq(tasks.status, 'pending'), lt(tasks.day, today)))
          .all()
          .map((r) => r.id);
        if (ids.length > 0) {
          tx.update(tasks).set({ status: 'missed' }).where(inArray(tasks.id, ids)).run();
        }
        tx.insert(settings)
          .values({ id: 1, lastRolloverDay: today })
          .onConflictDoUpdate({ target: settings.id, set: { lastRolloverDay: today } })
          .run();
        return ids;
      });
      return { today, missedIds };
    },
  };
}

export type DayBoundaryService = ReturnType<typeof createDayBoundaryService>;
