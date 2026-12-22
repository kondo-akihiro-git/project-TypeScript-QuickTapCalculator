import * as SQLite from 'expo-sqlite';

import type { Database } from './database';
import { migrate } from './migrations';

export async function openDatabase(): Promise<Database> {
  const sqlite = await SQLite.openDatabaseAsync('quicktap.db');
  const db: Database = {
    exec: (sql) => sqlite.execAsync(sql),
    run: async (sql, ...params) => {
      await sqlite.runAsync(sql, params);
    },
    all: <T>(sql: string, ...params: (string | number)[]) => sqlite.getAllAsync<T>(sql, params),
  };
  await db.exec('PRAGMA journal_mode = WAL');
  await migrate(db);
  return db;
}
