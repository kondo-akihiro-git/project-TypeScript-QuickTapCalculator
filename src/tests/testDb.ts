import { DatabaseSync } from 'node:sqlite';

import type { Database } from '../database/database';

/** Node内蔵SQLiteで本番と同じSQLを実行する。 */
export function createTestDb(sqlite = new DatabaseSync(':memory:')): Database {
  return {
    exec: async (sql) => {
      sqlite.exec(sql);
    },
    run: async (sql, ...params) => {
      sqlite.prepare(sql).run(...params);
    },
    all: async <T>(sql: string, ...params: (string | number)[]) =>
      sqlite.prepare(sql).all(...params).map((row) => ({ ...row }) as T),
  };
}
