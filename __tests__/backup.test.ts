/**
 * @jest-environment node
 */
import { fixedClock } from '@/core/time/clock';
import { createBackupRepository } from '@/features/backup/data/backupRepository';
import { buildBackup, parseBackup } from '@/features/backup/domain/backup';
import { createTemplateRepository } from '@/features/recurring/data/templateRepository';
import { createSettingsRepository } from '@/features/settings/data/settingsRepository';
import { createTaskRepository } from '@/features/today/data/taskRepository';
import { openTestDb, sequentialIds } from './helpers/testDb';

const NOW = new Date(2026, 10, 1, 10, 0);

function setup(prefix: string) {
  const { db } = openTestDb();
  const deps = { clock: fixedClock(NOW), newId: sequentialIds(prefix) };
  return {
    tasks: createTaskRepository(db, deps),
    templates: createTemplateRepository(db, deps),
    settings: createSettingsRepository(db),
    backup: createBackupRepository(db),
  };
}

function seed(app: ReturnType<typeof setup>) {
  app.settings.update({ dayEndTime: '02:00', theme: 'dark', eveningSummaryTime: '20:30' });
  app.templates.create(
    {
      title: 'Kitap oku',
      note: null,
      time: '21:00',
      reminderOffsetMin: 15,
      color: 'blue',
      sticker: 'book',
      rule: 'weekdays',
      weekdays: null,
    },
    '2026-10-01',
  );
  const t = app.tasks.create({
    title: 'Fizik ödevi — ğüşıöç İ',
    note: 'sayfa 42',
    day: '2026-11-01',
    time: '14:30',
    reminderOffsetMin: 5,
    color: 'pink',
    sticker: 'star',
  });
  app.tasks.check(t.id, '2026-11-01');
}

describe('JSON yedek', () => {
  it('dışa aktarılan yedek başka bir kurulumda aynen geri yüklenir', () => {
    const source = setup('a');
    seed(source);
    const json = JSON.stringify(buildBackup(source.backup.exportData(), NOW));

    const target = setup('b');
    target.tasks.create({
      title: 'Silinecek',
      note: null,
      day: '2026-11-01',
      time: null,
      reminderOffsetMin: null,
      color: 'yellow',
      sticker: null,
    });
    const parsed = parseBackup(json);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    target.backup.replaceAll(parsed.data);

    expect(target.backup.exportData()).toEqual(source.backup.exportData());
    expect(target.tasks.listByDay('2026-11-01').map((t) => t.title)).toEqual([
      'Fizik ödevi — ğüşıöç İ',
    ]);
    expect(target.settings.get()).toMatchObject({ theme: 'dark', lastRolloverDay: null });
  });

  it('bozuk ya da başka uygulamaya ait dosyayı reddeder', () => {
    expect(parseBackup('{bozuk')).toEqual({ ok: false, error: 'invalidJson' });
    expect(parseBackup('{"app":"baska"}')).toEqual({ ok: false, error: 'notNotcuk' });
    expect(parseBackup('{"app":"notcuk","version":99}')).toEqual({
      ok: false,
      error: 'unsupportedVersion',
    });
    const broken = { ...buildBackup(setup('c').backup.exportData(), NOW), tasks: [{ id: 1 }] };
    expect(parseBackup(JSON.stringify(broken))).toEqual({ ok: false, error: 'invalidData' });
  });
});
