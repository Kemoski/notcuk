import { create } from 'zustand';

import type { DayKey } from './day';

interface DayState {
  /** Mantıksal bugün; gün sınırı işlenene kadar null. */
  today: DayKey | null;
  setToday: (today: DayKey) => void;
}

export const useDayStore = create<DayState>((set) => ({
  today: null,
  setToday: (today) => set({ today }),
}));

/** Ekranlar "bugün"ü buradan okur (DayBoundaryGate içinde her zaman doludur). */
export function useToday(): DayKey {
  const today = useDayStore((s) => s.today);
  if (!today) throw new Error('useToday, DayBoundaryGate dışında kullanıldı');
  return today;
}
