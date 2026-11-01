import { and, count, eq, gte, isNotNull, min, sql } from 'drizzle-orm';

import { tasks, type Task } from '@/core/db/schema';
import type { AppDb } from '@/core/db/types';
import type { Clock } from '@/core/time/clock';
import type { DayKey } from '@/core/time/day';
import { transition } from '../domain/statusMachine';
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

  function requireTask(id: string): Task {
    const task = getById(id);
    if (!task) throw new Error(`Görev bulunamadı: ${id}`);
    return task;
  }

  return {
    /** Canlı sorgu (useLiveQuery) için: bir günün görevleri. */
    byDayQuery,
    getById,

    listByDay(day: DayKey): Task[] {
      return byDayQuery(day).all();
    },

    /** Bugünden itibaren hatırlatması olan bekleyen görevler (bildirim resync için). */
    listUpcomingReminders(fromDay: DayKey): Task[] {
      return db
        .select()
        .from(tasks)
        .where(
          and(
            eq(tasks.status, 'pending'),
            gte(tasks.day, fromDay),
            isNotNull(tasks.time),
            isNotNull(tasks.reminderOffsetMin),
          ),
        )
        .all();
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
      const current = requireTask(id);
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

    /** Yeşil tik. Gün bittiyse InvalidTransitionError fırlatır. */
    check(id: string, today: DayKey): Task {
      const task = requireTask(id);
      const status = transition(task, 'check', today);
      db.update(tasks)
        .set({ status, completedAt: clock.now().getTime() })
        .where(eq(tasks.id, id))
        .run();
      return getById(id)!;
    },

    /** Tiki geri alır; yalnızca gün bitmeden. */
    uncheck(id: string, today: DayKey): Task {
      const task = requireTask(id);
      const status = transition(task, 'uncheck', today);
      db.update(tasks).set({ status, completedAt: null }).where(eq(tasks.id, id)).run();
      return getById(id)!;
    },

    /**
     * Kaçırılan görevin bugüne yeni bir kopyasını açar; eski kayıt `missed` kalır.
     * Aynı görev ikinci kez taşınırsa mevcut kopya döner.
     */
    carryToToday(id: string, today: DayKey): Task {
      const task = requireTask(id);
      transition(task, 'carry', today);
      const existing = db.select().from(tasks).where(eq(tasks.carriedFromId, id)).get();
      if (existing) return existing;

      const copyId = newId();
      db.insert(tasks)
        .values({
          id: copyId,
          title: task.title,
          note: task.note,
          day: today,
          time: task.time,
          reminderOffsetMin: task.reminderOffsetMin,
          color: task.color,
          sticker: task.sticker,
          carriedFromId: id,
          status: 'pending',
          sortOrder: topSortOrder(today),
          createdAt: clock.now().getTime(),
        })
        .run();
      return getById(copyId)!;
    },

    /** Canlı sorgu için: gün başına toplam ve yapılmış görev sayısı (takvim ve seri). */
    dayStatsQuery() {
      return db
        .select({
          day: tasks.day,
          total: count(),
          done: sql<number>`sum(case when ${tasks.status} = 'done' then 1 else 0 end)`.mapWith(
            Number,
          ),
        })
        .from(tasks)
        .groupBy(tasks.day);
    },

    /** Canlı sorgu için: bugüne taşınmış görevlerin kaynak id'leri. */
    carriedSourcesQuery() {
      return db
        .select({ sourceId: tasks.carriedFromId })
        .from(tasks)
        .where(isNotNull(tasks.carriedFromId));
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
