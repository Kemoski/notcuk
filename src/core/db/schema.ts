import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const TASK_STATUSES = ['pending', 'done', 'missed'] as const;
export const TASK_COLORS = ['yellow', 'pink', 'blue', 'green', 'purple'] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];
export type TaskColor = (typeof TASK_COLORS)[number];

export const tasks = sqliteTable(
  'tasks',
  {
    id: text('id').primaryKey(),
    title: text('title').notNull(),
    note: text('note'),
    /** Görevin ait olduğu mantıksal gün, YYYY-MM-DD. */
    day: text('day').notNull(),
    /** HH:mm; boşsa saatsiz görev. */
    time: text('time'),
    reminderOffsetMin: integer('reminder_offset_min'),
    status: text('status', { enum: TASK_STATUSES }).notNull().default('pending'),
    sortOrder: integer('sort_order').notNull(),
    color: text('color', { enum: TASK_COLORS }).notNull().default('yellow'),
    sticker: text('sticker'),
    templateId: text('template_id'),
    carriedFromId: text('carried_from_id'),
    notificationId: integer('notification_id'),
    createdAt: integer('created_at').notNull(),
    completedAt: integer('completed_at'),
  },
  (t) => [index('tasks_day_idx').on(t.day)],
);

export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;
