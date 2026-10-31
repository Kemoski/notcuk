import type { BaseSQLiteDatabase } from 'drizzle-orm/sqlite-core';

import type * as schema from './schema';

/** Hem expo-sqlite (uygulama) hem better-sqlite3 (testler) sürücüsünü kapsar. */
export type AppDb = BaseSQLiteDatabase<'sync', unknown, typeof schema>;
