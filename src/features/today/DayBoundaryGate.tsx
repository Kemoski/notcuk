import { useEffect, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { useClock } from '@/core/time/ClockContext';
import { useDayStore } from '@/core/time/dayStore';
import { logicalToday } from '@/core/time/logicalDay';
import { useSettingsStore } from '@/features/settings/store';
import { processDayBoundary } from './processDayBoundary';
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

  useReminderSetup();

  useEffect(() => {
    if (!dayEndTime) return;
    const run = () => processDayBoundary(clock, dayEndTime);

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
  }, [clock, dayEndTime]);

  return today ? children : null;
}
