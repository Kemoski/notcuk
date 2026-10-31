import { and, eq, min } from 'drizzle-orm';

import { tasks, type Task } from '@/core/db/schema';
import type { AppDb } from '@/core/db/types';
import type { Clock } from '@/core/time/clock';
import type { DayKey } from '@/core/time/day';
import type { TaskInput } from '../domain/task';

export interface TaskRepositoryDeps {
  clock: Clock;
  newId: () => string;
}

export type TaskRepository = ReturnType<typeof createTaskRepository>;

export function createTaskRepository(db: AppDb, { clock, newId }: TaskRepositoryDeps) {
  /** Yeni ya da başka günden gelen görev listenin en üstüne girer. */
  function topSortOrder(day: DayKey): number {
    const row = db
      .select({ value: min(tasks.sortOrder) })
      .from(tasks)
      .where(eq(tasks.day, day))
      .get();
    return (row?.value ?? 1) - 1;
  }

  function byDayQuery(day: DayKey) {
    return db.select().from(tasks).where(eq(tasks.day, day));
  }

  function getById(id: string): Task | undefined {
    return db.select().from(tasks).where(eq(tasks.id, id)).get();
  }

  return {
    /** Canlı sorgu (useLiveQuery) için: bir günün görevleri. */
    byDayQuery,
    getById,

    listByDay(day: DayKey): Task[] {
      return byDayQuery(day).all();
    },

    create(input: TaskInput): Task {
      const id = newId();
      db.insert(tasks)
        .values({
          id,
          ...input,
          status: 'pending',
          sortOrder: topSortOrder(input.day),
          createdAt: clock.now().getTime(),
        })
        .run();
      return getById(id)!;
    },

    /** Gün değişirse görev yeni günün en üstüne geçer. */
    update(id: string, input: TaskInput): Task {
      const current = getById(id);
      if (!current) throw new Error(`Görev bulunamadı: ${id}`);
      const sortOrder = current.day === input.day ? current.sortOrder : topSortOrder(input.day);
      db.update(tasks)
        .set({ ...input, sortOrder })
        .where(eq(tasks.id, id))
        .run();
      return getById(id)!;
    },

    /** Silinen kaydı döndürür; "Geri al" için restore'a verilir. */
    remove(id: string): Task | undefined {
      const current = getById(id);
      if (current) db.delete(tasks).where(eq(tasks.id, id)).run();
      return current;
    },

    restore(task: Task): void {
      db.insert(tasks).values(task).onConflictDoNothing().run();
    },

    /** Verilen sıradaki görevlerin sort_order değerlerini 0..n-1 yapar. */
    reorder(day: DayKey, orderedIds: readonly string[]): void {
      db.transaction((tx) => {
        orderedIds.forEach((id, index) => {
          tx.update(tasks)
            .set({ sortOrder: index })
            .where(and(eq(tasks.id, id), eq(tasks.day, day)))
            .run();
        });
      });
    },
  };
}
