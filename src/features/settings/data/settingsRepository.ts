import { eq } from 'drizzle-orm';

import { settings, type Settings } from '@/core/db/schema';
import type { AppDb } from '@/core/db/types';
import { isValidTime } from '@/core/time/day';

const SETTINGS_ID = 1;
/** Akşam özeti yeni kurulumda 21:00'de açık gelir. */
export const DEFAULT_EVENING_SUMMARY_TIME = '21:00';

export type SettingsPatch = Partial<Omit<Settings, 'id' | 'lastRolloverDay'>>;

export function createSettingsRepository(db: AppDb) {
  function get(): Settings {
    const row = db.select().from(settings).where(eq(settings.id, SETTINGS_ID)).get();
    if (row) return row;
    db.insert(settings)
      .values({ id: SETTINGS_ID, eveningSummaryTime: DEFAULT_EVENING_SUMMARY_TIME })
      .onConflictDoNothing()
      .run();
    return db.select().from(settings).where(eq(settings.id, SETTINGS_ID)).get()!;
  }

  return {
    get,

    update(patch: SettingsPatch): Settings {
      if (patch.dayEndTime !== undefined && !isValidTime(patch.dayEndTime)) {
        throw new Error(`Geçersiz gün sonu saati: ${patch.dayEndTime}`);
      }
      if (patch.eveningSummaryTime && !isValidTime(patch.eveningSummaryTime)) {
        throw new Error(`Geçersiz özet saati: ${patch.eveningSummaryTime}`);
      }
      get();
      db.update(settings).set(patch).where(eq(settings.id, SETTINGS_ID)).run();
      return get();
    },
  };
}

export type SettingsRepository = ReturnType<typeof createSettingsRepository>;
