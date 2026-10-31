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

export const THEMES = ['light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

/** Tek satırlık ayarlar tablosu (id her zaman 1). */
export const settings = sqliteTable('settings', {
  id: integer('id').primaryKey(),
  /** HH:mm; bu saatten sonra gün biter. 00:00–05:00 arası önceki güne sayılır. */
  dayEndTime: text('day_end_time').notNull().default('23:59'),
  defaultReminderOffset: integer('default_reminder_offset').notNull().default(15),
  eveningSummaryTime: text('evening_summary_time'),
  theme: text('theme', { enum: THEMES }).notNull().default('light'),
  lastRolloverDay: text('last_rollover_day'),
});

export type Settings = typeof settings.$inferSelect;
