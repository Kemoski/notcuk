import { create } from 'zustand';

import type { Settings, Theme } from '@/core/db/schema';
import { onTasksChanged } from '@/features/today/onTasksChanged';
import { settingsRepository } from './data/repository';

interface SettingsState {
  settings: Settings | null;
  hydrate: () => void;
  setDayEndTime: (time: string) => void;
  setTheme: (theme: Theme) => void;
  /** null = akşam özeti kapalı. */
  setEveningSummaryTime: (time: string | null) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: null,
  hydrate: () => set({ settings: settingsRepository.get() }),
  setDayEndTime: (dayEndTime) => set({ settings: settingsRepository.update({ dayEndTime }) }),
  setTheme: (theme) => set({ settings: settingsRepository.update({ theme }) }),
  setEveningSummaryTime: (eveningSummaryTime) => {
    set({ settings: settingsRepository.update({ eveningSummaryTime }) });
    onTasksChanged();
  },
}));
