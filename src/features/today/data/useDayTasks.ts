import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import type { DayKey } from '@/core/time/day';
import { taskRepository } from './repository';

/** Seçili günün görevleri; veritabanı değiştikçe kendiliğinden güncellenir. */
export function useDayTasks(day: DayKey) {
  const { data } = useLiveQuery(taskRepository.byDayQuery(day), [day]);
  return data;
}
