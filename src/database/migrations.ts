import { Database, transaction } from './database';

/** 配列の位置 = user_version。公開後は既存の要素を書き換えず、末尾に足す。 */
const MIGRATIONS: ((db: Database) => Promise<void>)[] = [
  async (db) => {
    await db.exec(`
      CREATE TABLE custom_buttons (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        amount TEXT NOT NULL,
        color TEXT NOT NULL,
        sort_order INTEGER NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE app_settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
    `);
    // サンプルボタンは初回だけ。ユーザーが全部消しても復活させない。
    const samples = [
      ['Item A', '100', 'blue'],
      ['Item B', '200', 'green'],
      ['Item C', '300', 'orange'],
      ['Item D', '500', 'purple'],
    ];
    const now = new Date().toISOString();
    for (const [index, [name, amount, color]] of samples.entries()) {
      await db.run(
        'INSERT INTO custom_buttons VALUES (?, ?, ?, ?, ?, ?, ?)',
        `sample-${index + 1}`, name, amount, color, index, now, now,
      );
    }
  },
];

export async function migrate(db: Database): Promise<void> {
  const [row] = await db.all<{ user_version: number }>('PRAGMA user_version');
  for (let version = row.user_version; version < MIGRATIONS.length; version++) {
    await transaction(db, async () => {
      await MIGRATIONS[version](db);
      await db.exec(`PRAGMA user_version = ${version + 1}`);
    });
  }
}
