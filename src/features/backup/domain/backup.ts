import {
  RECURRENCE_RULES,
  TASK_COLORS,
  TASK_STATUSES,
  THEMES,
  type RecurringTemplate,
  type Settings,
  type Task,
} from '@/core/db/schema';
import { REMINDER_OFFSETS } from '@/core/notifications/reminder';
import { isStickerKey } from '@/core/stickers';
import { isDayKey, isValidTime } from '@/core/time/day';
import { TITLE_MAX_LENGTH } from '@/features/today/domain/task';

export const BACKUP_APP = 'notcuk';
export const BACKUP_VERSION = 1;

export interface BackupData {
  tasks: Task[];
  templates: RecurringTemplate[];
  settings: Pick<Settings, 'dayEndTime' | 'defaultReminderOffset' | 'eveningSummaryTime' | 'theme'>;
}

export interface BackupFile extends BackupData {
  app: typeof BACKUP_APP;
  version: typeof BACKUP_VERSION;
  exportedAt: string;
}

export type BackupError =
  'tooLarge' | 'invalidJson' | 'notNotcuk' | 'unsupportedVersion' | 'invalidData';

export function buildBackup(data: BackupData, exportedAt: Date): BackupFile {
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: exportedAt.toISOString(),
    ...data,
  };
}

/*
 * Yedek dosyası dışarıdan gelir (paylaşılmış, düzenlenmiş ya da kötü niyetli
 * olabilir). Tipin yanında içerik de doğrulanır: geçersiz bir gün ya da saat
 * sonradan ekranları çökertir, aşırı büyük değerler belleği tüketir.
 */
/** Dosya bundan büyükse okunmadan reddedilir (gerçek bir yedek birkaç yüz KB'tır). */
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;
const MAX_ITEMS = 50_000;
const MAX_ID_LENGTH = 64;
const MAX_NOTE_LENGTH = 10_000;

const isString = (v: unknown): v is string => typeof v === 'string';
const isId = (v: unknown) => isString(v) && v.length > 0 && v.length <= MAX_ID_LENGTH;
const isNullableId = (v: unknown) => v === null || isId(v);
const isTitle = (v: unknown) => isString(v) && v.trim().length > 0 && v.length <= TITLE_MAX_LENGTH;
const isNote = (v: unknown) => v === null || (isString(v) && v.length <= MAX_NOTE_LENGTH);
const isTime = (v: unknown) => isString(v) && isValidTime(v);
const isNullableTime = (v: unknown) => v === null || isTime(v);
const isNullableDay = (v: unknown) => v === null || isDayKey(v);
const isInt = (v: unknown) => Number.isSafeInteger(v);
const isNullableInt = (v: unknown) => v === null || isInt(v);
const isReminder = (v: unknown) =>
  v === null || (REMINDER_OFFSETS as readonly unknown[]).includes(v);
const isSticker = (v: unknown) => v === null || isStickerKey(v);
const isWeekdays = (v: unknown) => v === null || (isString(v) && /^[1-7](,[1-7]){0,6}$/.test(v));
const oneOf = (values: readonly string[], v: unknown) => isString(v) && values.includes(v);
const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function isTask(v: unknown): v is Task {
  return (
    isObject(v) &&
    isId(v.id) &&
    isTitle(v.title) &&
    isDayKey(v.day) &&
    isNote(v.note) &&
    isNullableTime(v.time) &&
    isReminder(v.reminderOffsetMin) &&
    oneOf(TASK_STATUSES, v.status) &&
    isInt(v.sortOrder) &&
    oneOf(TASK_COLORS, v.color) &&
    isSticker(v.sticker) &&
    isNullableId(v.templateId) &&
    isNullableId(v.carriedFromId) &&
    isInt(v.createdAt) &&
    isNullableInt(v.completedAt)
  );
}

function isTemplate(v: unknown): v is RecurringTemplate {
  return (
    isObject(v) &&
    isId(v.id) &&
    isTitle(v.title) &&
    isNote(v.note) &&
    isNullableTime(v.time) &&
    isReminder(v.reminderOffsetMin) &&
    oneOf(TASK_COLORS, v.color) &&
    isSticker(v.sticker) &&
    oneOf(RECURRENCE_RULES, v.rule) &&
    isWeekdays(v.weekdays) &&
    isDayKey(v.startDay) &&
    isNullableDay(v.endDay) &&
    typeof v.isActive === 'boolean'
  );
}

function isSettings(v: unknown): v is BackupData['settings'] {
  return (
    isObject(v) &&
    isTime(v.dayEndTime) &&
    isInt(v.defaultReminderOffset) &&
    (REMINDER_OFFSETS as readonly unknown[]).includes(v.defaultReminderOffset) &&
    isNullableTime(v.eveningSummaryTime) &&
    oneOf(THEMES, v.theme)
  );
}

const hasUniqueIds = (items: readonly { id: string }[]) =>
  new Set(items.map((i) => i.id)).size === items.length;

/** Yedek dosyasını çözer ve doğrular; hatalı dosya veritabanına dokunmadan reddedilir. */
export function parseBackup(
  json: string,
): { ok: true; data: BackupData } | { ok: false; error: BackupError } {
  if (json.length > MAX_BACKUP_BYTES) return { ok: false, error: 'tooLarge' };
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return { ok: false, error: 'invalidJson' };
  }
  if (!isObject(raw) || raw.app !== BACKUP_APP) return { ok: false, error: 'notNotcuk' };
  if (raw.version !== BACKUP_VERSION) return { ok: false, error: 'unsupportedVersion' };

  const { tasks, templates, settings } = raw;
  if (
    !Array.isArray(tasks) ||
    tasks.length > MAX_ITEMS ||
    !tasks.every(isTask) ||
    !hasUniqueIds(tasks) ||
    !Array.isArray(templates) ||
    templates.length > MAX_ITEMS ||
    !templates.every(isTemplate) ||
    !hasUniqueIds(templates) ||
    !isSettings(settings)
  ) {
    return { ok: false, error: 'invalidData' };
  }
  return {
    ok: true,
    data: {
      tasks: tasks.map((t) => ({ ...t, notificationId: null })),
      templates,
      settings: {
        dayEndTime: settings.dayEndTime,
        defaultReminderOffset: settings.defaultReminderOffset,
        eveningSummaryTime: settings.eveningSummaryTime,
        theme: settings.theme,
      },
    },
  };
}

/** "notcuk-yedek-2026-11-01.json" */
export function backupFileName(day: string): string {
  return `notcuk-yedek-${day}.json`;
}
