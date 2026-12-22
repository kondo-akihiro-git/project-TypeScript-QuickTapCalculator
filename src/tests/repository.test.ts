/**
 * @jest-environment node
 */
import { DatabaseSync } from 'node:sqlite';

import { migrate } from '../database/migrations';
import { deleteButton, listButtons } from '../features/buttons/buttonRepository';
import { saveButton, validateButton } from '../features/buttons/buttonService';
import { loadSettings, saveSetting } from '../features/settings/settingsRepository';
import { createTestDb } from './testDb';

const setup = async () => {
  const sqlite = new DatabaseSync(':memory:');
  const db = createTestDb(sqlite);
  await migrate(db);
  return { sqlite, db };
};

it('初回はサンプルボタン4つ', async () => {
  const { db } = await setup();
  expect((await listButtons(db)).map((b) => [b.name, b.amount])).toEqual([
    ['Item A', '100'], ['Item B', '200'], ['Item C', '300'], ['Item D', '500'],
  ]);
});

it('追加・編集・削除し、再起動してもサンプルは復活しない', async () => {
  const { sqlite, db } = await setup();
  expect(await saveButton(db, { name: "  O'Water  ", amount: '0.50', color: 'red' })).toBeNull();
  const added = (await listButtons(db)).at(-1)!;
  expect(added).toMatchObject({ name: "O'Water", amount: '0.5', color: 'red' });

  await saveButton(db, { name: 'Juice', amount: '250', color: 'gray' }, added.id);
  expect((await listButtons(db)).at(-1)).toMatchObject({ id: added.id, name: 'Juice', amount: '250' });

  for (const button of await listButtons(db)) await deleteButton(db, button.id);
  await migrate(createTestDb(sqlite));
  expect(await listButtons(db)).toEqual([]);
});

it('不正な入力は保存しない', async () => {
  const { db } = await setup();
  expect(await saveButton(db, { name: '   ', amount: '0', color: 'blue' })).toEqual({
    name: 'errorNameRequired', amount: 'errorAmount',
  });
  expect(validateButton({ name: 'a'.repeat(21), amount: '1', color: 'blue' }).ok).toBe(false);
  expect(validateButton({ name: 'a'.repeat(20), amount: '1', color: 'blue' }).ok).toBe(true);
  expect(await listButtons(db)).toHaveLength(4);
});

it('上限(将来の有料版用)を超えて追加しない', async () => {
  const { db } = await setup();
  await saveButton(db, { name: 'x', amount: '1', color: 'blue' }, undefined, { maxButtons: 4 });
  expect(await listButtons(db)).toHaveLength(4);
});

it('設定の初期値と保存', async () => {
  const { db } = await setup();
  expect(await loadSettings(db, 'KES')).toEqual({
    currencyCode: 'KES', languageCode: 'en',
  });
  await saveSetting(db, 'languageCode', 'sw');
  // 提案が変わっても保存済みの通貨を使う
  expect(await loadSettings(db, 'NGN')).toEqual({
    currencyCode: 'KES', languageCode: 'sw',
  });
});
