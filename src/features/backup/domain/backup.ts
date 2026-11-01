import {
  RECURRENCE_RULES,
  TASK_COLORS,
  TASK_STATUSES,
  THEMES,
  type RecurringTemplate,
  type Settings,
  type Task,
} from '@/core/db/schema';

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

export type BackupError = 'invalidJson' | 'notNotcuk' | 'unsupportedVersion' | 'invalidData';

export function buildBackup(data: BackupData, exportedAt: Date): BackupFile {
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: exportedAt.toISOString(),
    ...data,
  };
}

const isString = (v: unknown): v is string => typeof v === 'string';
const isNullableString = (v: unknown) => v === null || isString(v);
const isNullableNumber = (v: unknown) => v === null || typeof v === 'number';
const oneOf = (values: readonly string[], v: unknown) => isString(v) && values.includes(v);
const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function isTask(v: unknown): v is Task {
  return (
    isObject(v) &&
    isString(v.id) &&
    isString(v.title) &&
    isString(v.day) &&
    isNullableString(v.note) &&
    isNullableString(v.time) &&
    isNullableNumber(v.reminderOffsetMin) &&
    oneOf(TASK_STATUSES, v.status) &&
    typeof v.sortOrder === 'number' &&
    oneOf(TASK_COLORS, v.color) &&
    isNullableString(v.sticker) &&
    isNullableString(v.templateId) &&
    isNullableString(v.carriedFromId) &&
    typeof v.createdAt === 'number' &&
    isNullableNumber(v.completedAt)
  );
}

function isTemplate(v: unknown): v is RecurringTemplate {
  return (
    isObject(v) &&
    isString(v.id) &&
    isString(v.title) &&
    isNullableString(v.note) &&
    isNullableString(v.time) &&
    isNullableNumber(v.reminderOffsetMin) &&
    oneOf(TASK_COLORS, v.color) &&
    isNullableString(v.sticker) &&
    oneOf(RECURRENCE_RULES, v.rule) &&
    isNullableString(v.weekdays) &&
    isString(v.startDay) &&
    isNullableString(v.endDay) &&
    typeof v.isActive === 'boolean'
  );
}

function isSettings(v: unknown): v is BackupData['settings'] {
  return (
    isObject(v) &&
    isString(v.dayEndTime) &&
    typeof v.defaultReminderOffset === 'number' &&
    isNullableString(v.eveningSummaryTime) &&
    oneOf(THEMES, v.theme)
  );
}

/** Yedek dosyasını çözer ve doğrular; hatalı dosya veritabanına dokunmadan reddedilir. */
export function parseBackup(
  json: string,
): { ok: true; data: BackupData } | { ok: false; error: BackupError } {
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
    !tasks.every(isTask) ||
    !Array.isArray(templates) ||
    !templates.every(isTemplate) ||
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
