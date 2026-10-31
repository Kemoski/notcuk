/**
 * @jest-environment node
 */
import { createDayBoundaryService } from '@/core/time/dayBoundaryService';
import { createSettingsRepository } from '@/features/settings/data/settingsRepository';
import { createTaskRepository } from '@/features/today/data/taskRepository';
import type { TaskInput } from '@/features/today/domain/task';
import { mutableClock, openTestDb, sequentialIds } from './helpers/testDb';

const input = (title: string, day: string): TaskInput => ({
  title,
  note: null,
  day,
  time: null,
  reminderOffsetMin: null,
  sticker: null,
  color: 'yellow',
});

function setup(start: Date) {
  const { db } = openTestDb();
  const clock = mutableClock(start);
  const repo = createTaskRepository(db, { clock, newId: sequentialIds() });
  const boundary = createDayBoundaryService(db, clock);
  const settings = createSettingsRepository(db);
  const status = (id: string) => repo.getById(id)!.status;
  return { repo, boundary, settings, clock, status };
}

describe('DayBoundaryService', () => {
  it('sahte saatle 23:58 → 00:01: dünkü bekleyen görev kırmızıya döner', () => {
    const { repo, boundary, clock, status } = setup(new Date(2026, 9, 30, 23, 58));
    const odev = repo.create(input('Fizik ödevi', '2026-10-30'));
    const spor = repo.create(input('Spor', '2026-10-30'));
    repo.check(spor.id, '2026-10-30');

    expect(boundary.rollover('23:59')).toEqual({ today: '2026-10-30', missedIds: [] });
    expect(status(odev.id)).toBe('pending');

    clock.set(new Date(2026, 9, 31, 0, 1));
    expect(boundary.rollover('23:59')).toEqual({ today: '2026-10-31', missedIds: [odev.id] });
    expect(status(odev.id)).toBe('missed');
    expect(status(spor.id)).toBe('done');
  });

  it("gün sonu 02:00 iken 01:30'da dünkü görev hâlâ bugüne sayılır", () => {
    const { repo, boundary, clock, status } = setup(new Date(2026, 9, 31, 1, 30));
    const task = repo.create(input('Gece çalışması', '2026-10-30'));

    expect(boundary.rollover('02:00').today).toBe('2026-10-30');
    expect(status(task.id)).toBe('pending');
    // Hâlâ "bugün" olduğu için tik atılabilir.
    expect(repo.check(task.id, '2026-10-30').status).toBe('done');
    repo.uncheck(task.id, '2026-10-30');

    clock.set(new Date(2026, 9, 31, 2, 0));
    expect(boundary.rollover('02:00').today).toBe('2026-10-31');
    expect(status(task.id)).toBe('missed');
  });

  it('bugünkü ve gelecekteki görevlere dokunmaz; iki kez çalışınca sonuç aynı', () => {
    const { repo, boundary, settings, status } = setup(new Date(2026, 9, 31, 9, 0));
    const old = repo.create(input('Eski', '2026-10-28'));
    const today = repo.create(input('Bugün', '2026-10-31'));
    const later = repo.create(input('Yarın', '2026-11-01'));

    const first = boundary.rollover('23:59');
    const second = boundary.rollover('23:59');

    expect(first.missedIds).toEqual([old.id]);
    expect(second.missedIds).toEqual([]);
    expect([old, today, later].map((t) => status(t.id))).toEqual(['missed', 'pending', 'pending']);
    expect(settings.get().lastRolloverDay).toBe('2026-10-31');
  });

  it('ertesi gün yeşil tik geri alınamaz', () => {
    const { repo, boundary, clock } = setup(new Date(2026, 9, 30, 20, 0));
    const task = repo.create(input('Kitap', '2026-10-30'));
    repo.check(task.id, '2026-10-30');

    clock.set(new Date(2026, 9, 31, 8, 0));
    const { today } = boundary.rollover('23:59');
    expect(() => repo.uncheck(task.id, today)).toThrow();
  });
});

describe('Bugüne taşı', () => {
  it('kaçırılan görevin bugüne kopyasını açar, eski kayıt kırmızı kalır', () => {
    const { repo, boundary, status } = setup(new Date(2026, 9, 31, 9, 0));
    const missed = repo.create({
      ...input('Fizik ödevi', '2026-10-30'),
      time: '14:30',
      color: 'pink',
    });
    repo.create(input('Bugünkü', '2026-10-31'));
    boundary.rollover('23:59');

    const copy = repo.carryToToday(missed.id, '2026-10-31');

    expect(copy).toMatchObject({
      title: 'Fizik ödevi',
      day: '2026-10-31',
      time: '14:30',
      color: 'pink',
      status: 'pending',
      carriedFromId: missed.id,
    });
    expect(copy.id).not.toBe(missed.id);
    expect(status(missed.id)).toBe('missed');
    expect(repo.carryToToday(missed.id, '2026-10-31').id).toBe(copy.id);
    expect(repo.carriedSourcesQuery().all()).toEqual([{ sourceId: missed.id }]);
  });

  it('kaçırılmamış görev taşınamaz', () => {
    const { repo } = setup(new Date(2026, 9, 31, 9, 0));
    const task = repo.create(input('Bugünkü', '2026-10-31'));
    expect(() => repo.carryToToday(task.id, '2026-10-31')).toThrow();
  });
});

describe('SettingsRepository', () => {
  it('varsayılan ayarları oluşturur ve günceller', () => {
    const { settings } = setup(new Date(2026, 9, 31, 9, 0));
    expect(settings.get()).toMatchObject({ dayEndTime: '23:59', defaultReminderOffset: 15 });
    expect(settings.update({ dayEndTime: '02:00' }).dayEndTime).toBe('02:00');
    expect(() => settings.update({ dayEndTime: '2:00' })).toThrow();
  });
});
