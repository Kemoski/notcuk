import { eq } from 'drizzle-orm';

import { recurringTemplates, settings, tasks } from '@/core/db/schema';
import type { AppDb } from '@/core/db/types';
import type { BackupData } from '../domain/backup';

const SETTINGS_ID = 1;

export function createBackupRepository(db: AppDb) {
  return {
    exportData(): BackupData {
      const row = db.select().from(settings).where(eq(settings.id, SETTINGS_ID)).get();
      return {
        tasks: db.select().from(tasks).all(),
        templates: db.select().from(recurringTemplates).all(),
        settings: {
          dayEndTime: row?.dayEndTime ?? '23:59',
          defaultReminderOffset: row?.defaultReminderOffset ?? 15,
          eveningSummaryTime: row?.eveningSummaryTime ?? null,
          theme: row?.theme ?? 'light',
        },
      };
    },

    /**
     * Bütün veriyi yedektekiyle değiştirir. Tek transaction: bir şey ters
     * giderse hiçbir şey silinmez. Gün sonu işlemi yedeğe göre yeniden çalışsın
     * diye last_rollover_day sıfırlanır.
     */
    replaceAll(data: BackupData): void {
      db.transaction((tx) => {
        tx.delete(tasks).run();
        tx.delete(recurringTemplates).run();
        if (data.templates.length > 0) tx.insert(recurringTemplates).values(data.templates).run();
        if (data.tasks.length > 0) tx.insert(tasks).values(data.tasks).run();
        tx.insert(settings)
          .values({ id: SETTINGS_ID, ...data.settings, lastRolloverDay: null })
          .onConflictDoUpdate({
            target: settings.id,
            set: { ...data.settings, lastRolloverDay: null },
          })
          .run();
      });
    },
  };
}

export type BackupRepository = ReturnType<typeof createBackupRepository>;
