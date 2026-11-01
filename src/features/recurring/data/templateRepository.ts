import { and, eq, min } from 'drizzle-orm';

import { recurringTemplates, tasks, type RecurringTemplate, type Task } from '@/core/db/schema';
import type { AppDb } from '@/core/db/types';
import type { Clock } from '@/core/time/clock';
import type { DayKey } from '@/core/time/day';
import { appliesOn, type RoutineInput } from '../domain/recurrence';

export interface TemplateRepositoryDeps {
  clock: Clock;
  newId: () => string;
}

export function createTemplateRepository(db: AppDb, { clock, newId }: TemplateRepositoryDeps) {
  function getById(id: string): RecurringTemplate | undefined {
    return db.select().from(recurringTemplates).where(eq(recurringTemplates.id, id)).get();
  }

  return {
    getById,

    /** Canlı sorgu için: tüm rutinler. */
    listQuery() {
      return db.select().from(recurringTemplates).orderBy(recurringTemplates.time);
    },

    /** Yeni rutin bugünden başlar. */
    create(input: RoutineInput, startDay: DayKey): RecurringTemplate {
      const id = newId();
      db.insert(recurringTemplates)
        .values({ id, ...input, startDay, isActive: true })
        .run();
      return getById(id)!;
    },

    /** Değişiklik ileriki günlere yansır; bugün zaten üretilmiş görev olduğu gibi kalır. */
    update(id: string, input: RoutineInput): RecurringTemplate {
      db.update(recurringTemplates).set(input).where(eq(recurringTemplates.id, id)).run();
      const template = getById(id);
      if (!template) throw new Error(`Rutin bulunamadı: ${id}`);
      return template;
    },

    setActive(id: string, isActive: boolean): void {
      db.update(recurringTemplates).set({ isActive }).where(eq(recurringTemplates.id, id)).run();
    },

    /** Rutini siler; daha önce üretilmiş görevler geçmiş kayıt olarak kalır. */
    remove(id: string): void {
      db.delete(recurringTemplates).where(eq(recurringTemplates.id, id)).run();
    },

    /**
     * O güne ait görevleri üretir ve yalnızca yeni oluşanları döndürür.
     * Aynı gün tekrar çağrılırsa hiçbir şey üretmez: (template_id, day)
     * benzersiz indeksi ve önceden var mı kontrolü çift üretimi engeller.
     */
    generateForDay(day: DayKey): Task[] {
      return db.transaction((tx) => {
        const templates = tx.select().from(recurringTemplates).all();
        const created: Task[] = [];
        for (const t of templates) {
          if (!appliesOn(t, day)) continue;
          const exists = tx
            .select({ id: tasks.id })
            .from(tasks)
            .where(and(eq(tasks.templateId, t.id), eq(tasks.day, day)))
            .get();
          if (exists) continue;

          const top = tx
            .select({ value: min(tasks.sortOrder) })
            .from(tasks)
            .where(eq(tasks.day, day))
            .get();
          const task = {
            id: newId(),
            title: t.title,
            note: t.note,
            day,
            time: t.time,
            reminderOffsetMin: t.reminderOffsetMin,
            color: t.color,
            sticker: t.sticker,
            templateId: t.id,
            status: 'pending' as const,
            sortOrder: (top?.value ?? 1) - 1,
            createdAt: clock.now().getTime(),
          };
          tx.insert(tasks).values(task).onConflictDoNothing().run();
          const row = tx.select().from(tasks).where(eq(tasks.id, task.id)).get();
          if (row) created.push(row);
        }
        return created;
      });
    },
  };
}

export type TemplateRepository = ReturnType<typeof createTemplateRepository>;
