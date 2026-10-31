import { create } from 'zustand';

import type { DayKey } from '@/core/time/day';

interface TodayState {
  /** null = bugün; böylece gün değişince ekran kendiliğinden yeni güne geçer. */
  selectedDay: DayKey | null;
  selectDay: (day: DayKey | null) => void;
}

export const useTodayStore = create<TodayState>((set) => ({
  selectedDay: null,
  selectDay: (day) => set({ selectedDay: day }),
}));
