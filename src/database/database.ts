/** テストで実SQLを検証できるように、使う操作だけを定義する。 */
export type Database = {
  exec(sql: string): Promise<void>;
  run(sql: string, ...params: (string | number)[]): Promise<void>;
  all<T>(sql: string, ...params: (string | number)[]): Promise<T[]>;
};

export async function transaction(db: Database, work: () => Promise<void>): Promise<void> {
  await db.exec('BEGIN');
  try {
    await work();
    await db.exec('COMMIT');
  } catch (error) {
    await db.exec('ROLLBACK');
    throw error;
  }
}
