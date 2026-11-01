import { db } from '@/core/db/client';
import type { Clock } from '@/core/time/clock';
import { createDayBoundaryService } from '@/core/time/dayBoundaryService';
import { useDayStore } from '@/core/time/dayStore';
import { routineCommands } from '@/features/recurring/routineCommands';
import { taskCommands } from './taskCommands';

/**
 * Açılışta, ön plana gelişte, gün değişiminde ve yedek geri yüklenince çalışan
 * sıra: gün sonu → bugünün rutin görevleri → "bugün"ü yayınla → bildirimleri
 * (kaçırılanlar iptal, kalanlar ve akşam özeti) veritabanıyla eşitle.
 */
export function processDayBoundary(clock: Clock, dayEndTime: string): void {
  const { today, missedIds } = createDayBoundaryService(db, clock).rollover(dayEndTime);
  // Aynı gün tekrar çalışırsa bir şey üretmez.
  routineCommands.generateToday(today);
  useDayStore.getState().setToday(today);
  taskCommands.resyncReminders(today, missedIds).catch(() => undefined);
}
