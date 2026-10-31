import path from 'node:path';

import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';

import * as schema from '@/core/db/schema';

const MIGRATIONS = path.join(__dirname, '..', '..', 'src', 'core', 'db', 'migrations');

/** Uygulamanın migration'larıyla kurulmuş gerçek bir SQLite veritabanı. */
export function openTestDb(file = ':memory:') {
  const sqlite = new Database(file);
  const db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: MIGRATIONS });
  return { db, close: () => sqlite.close() };
}

/** Değiştirilebilir sahte saat: testte "saat 23:58, sonra 00:01" senaryoları için. */
export function mutableClock(start: Date) {
  let current = new Date(start.getTime());
  return {
    now: () => new Date(current.getTime()),
    set: (date: Date) => {
      current = new Date(date.getTime());
    },
  };
}

export function sequentialIds(prefix = 't') {
  let n = 0;
  return () => `${prefix}${++n}`;
}
