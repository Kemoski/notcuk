import { useEffect, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { db } from '@/core/db/client';
import { useClock } from '@/core/time/ClockContext';
import { createDayBoundaryService } from '@/core/time/dayBoundaryService';
import { useDayStore } from '@/core/time/dayStore';
import { logicalToday } from '@/core/time/logicalDay';
import { useSettingsStore } from '@/features/settings/store';
import { routineCommands } from '@/features/recurring/routineCommands';
import { taskCommands } from './taskCommands';
import { useReminderSetup } from './useReminderSetup';

/** Uygulama açıkken gece yarısı geçerse diye mantıksal günü bu aralıkla yokla. */
const DAY_CHECK_INTERVAL_MS = 30_000;

/**
 * Gün sonunu işler ve mantıksal "bugün"ü yayınlar: açılışta, ön plana gelişte,
 * gün sonu saati değişince ve açıkken gün değiştiğinde. Her seferinde
 * bildirimler de veritabanıyla eşitlenir (resyncAll). Hazır olana kadar
 * çocuklarını göstermez, böylece ekranlar hep güncel günü görür.
 */
export function DayBoundaryGate({ children }: { children: ReactNode }) {
  const clock = useClock();
  const dayEndTime = useSettingsStore((s) => s.settings?.dayEndTime);
  const today = useDayStore((s) => s.today);
  const setToday = useDayStore((s) => s.setToday);

  useReminderSetup();

  useEffect(() => {
    if (!dayEndTime) return;
    const service = createDayBoundaryService(db, clock);
    const run = () => {
      const { today: newToday, missedIds } = service.rollover(dayEndTime);
      // Bugünün rutin görevleri (aynı gün tekrar çalışırsa bir şey üretmez).
      routineCommands.generateToday(newToday);
      setToday(newToday);
      // Kaçırılanların bildirimini iptal et, kalanları (yeni rutinler dahil) eşitle.
      taskCommands.resyncReminders(newToday, missedIds).catch(() => undefined);
    };

    run();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') run();
    });
    const timer = setInterval(() => {
      if (logicalToday(clock.now(), dayEndTime) !== useDayStore.getState().today) run();
    }, DAY_CHECK_INTERVAL_MS);

    return () => {
      subscription.remove();
      clearInterval(timer);
    };
  }, [clock, dayEndTime, setToday]);

  return today ? children : null;
}
