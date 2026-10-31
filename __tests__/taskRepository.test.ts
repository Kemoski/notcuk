/**
 * @jest-environment node
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';

import * as schema from '@/core/db/schema';
import { fixedClock } from '@/core/time/clock';
import { createTaskRepository, type TaskRepository } from '@/features/today/data/taskRepository';
import type { TaskInput } from '@/features/today/domain/task';

const MIGRATIONS = path.join(__dirname, '..', 'src', 'core', 'db', 'migrations');
const NOW = new Date(2026, 9, 31, 10, 0);

function openRepo(file = ':memory:') {
  const sqlite = new Database(file);
  const db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: MIGRATIONS });
  let n = 0;
  const repo = createTaskRepository(db, { clock: fixedClock(NOW), newId: () => `t${++n}` });
  return { repo, close: () => sqlite.close() };
}

const input = (patch: Partial<TaskInput> = {}): TaskInput => ({
  title: 'Görev',
  note: null,
  day: '2026-10-31',
  time: null,
  color: 'yellow',
  ...patch,
});

describe('TaskRepository', () => {
  const byOrder = (repo: TaskRepository, day: string) =>
    [...repo.listByDay(day)].sort((x, y) => x.sortOrder - y.sortOrder).map((t) => t.title);

  it('yeni görevi bekliyor durumunda ve listenin en üstüne ekler', () => {
    const { repo } = openRepo();
    const a = repo.create(input({ title: 'Fizik ödevi' }));
    repo.create(input({ title: 'Spor' }));
    repo.create(input({ title: 'Yarın', day: '2026-11-01' }));

    expect(a).toMatchObject({ status: 'pending', createdAt: NOW.getTime() });
    expect(byOrder(repo, '2026-10-31')).toEqual(['Spor', 'Fizik ödevi']);
    expect(repo.listByDay('2026-11-01')).toHaveLength(1);
  });

  it('elle sıralamadan sonra eklenen görev yine en üste girer', () => {
    const { repo } = openRepo();
    const [a, b] = ['A', 'B'].map((title) => repo.create(input({ title })));
    repo.reorder('2026-10-31', [a.id, b.id]);
    repo.create(input({ title: 'C' }));

    expect(byOrder(repo, '2026-10-31')).toEqual(['C', 'A', 'B']);
  });

  it('düzenler; gün değişirse yeni günün en üstüne taşır', () => {
    const { repo } = openRepo();
    repo.create(input({ title: 'Yarınki', day: '2026-11-01' }));
    const task = repo.create(input({ title: 'Eski' }));

    const same = repo.update(task.id, input({ title: 'Yeni', time: '14:30', note: 'not' }));
    expect(same).toMatchObject({ title: 'Yeni', time: '14:30', note: 'not' });
    expect(same.sortOrder).toBe(task.sortOrder);

    repo.update(task.id, input({ title: 'Yeni', day: '2026-11-01' }));
    expect(byOrder(repo, '2026-11-01')).toEqual(['Yeni', 'Yarınki']);
  });

  it('silinen görevi geri alabilir', () => {
    const { repo } = openRepo();
    const task = repo.create(input());

    const removed = repo.remove(task.id);
    expect(repo.listByDay('2026-10-31')).toHaveLength(0);

    repo.restore(removed!);
    expect(repo.getById(task.id)).toEqual(task);
  });

  it('sıralamayı kaydeder', () => {
    const { repo } = openRepo();
    const [a, b, c] = ['A', 'B', 'C'].map((title) => repo.create(input({ title })));

    repo.reorder('2026-10-31', [c.id, a.id, b.id]);

    expect(byOrder(repo, '2026-10-31')).toEqual(['C', 'A', 'B']);
  });

  it('veritabanı kapatılıp açılınca görevler aynen duruyor', () => {
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'notcuk-')), 'test.db');
    const first = openRepo(file);
    const task = first.repo.create(input({ title: 'Kalıcı', time: '09:00', color: 'pink' }));
    first.close();

    const second = openRepo(file);
    expect(second.repo.listByDay('2026-10-31')).toEqual([task]);
    second.close();
  });
});
