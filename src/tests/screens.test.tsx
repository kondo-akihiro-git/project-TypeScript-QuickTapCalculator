/** 画面の結合テスト。SQLiteはNode内蔵版に差し替えて、実際の画面遷移を通す。 */
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { Alert, AlertButton } from 'react-native';

import RootLayout from '../app/_layout';
import ButtonEditor from '../app/button-editor';
import CurrencySelector from '../app/currency-selector';
import Calculator from '../app/index';
import Info from '../app/info';
import LanguageSelector from '../app/language-selector';
import Settings from '../app/settings';
import type { Database } from '../database/database';

let mockDb: Database;
jest.mock('../database/openDatabase', () => ({ openDatabase: async () => mockDb }));
jest.mock('expo-localization', () => ({ getLocales: () => [{ regionCode: 'NG', currencyCode: null }] }));

const routes = {
  _layout: RootLayout,
  index: Calculator,
  'button-editor': ButtonEditor,
  'currency-selector': CurrencySelector,
  settings: Settings,
  'language-selector': LanguageSelector,
  info: Info,
};

beforeEach(async () => {
  const { createTestDb } = require('./testDb');
  const { migrate } = require('../database/migrations');
  mockDb = createTestDb();
  await migrate(mockDb);
  // 確認ダイアログは最後のボタン(実行)を押す
  jest.spyOn(Alert, 'alert').mockImplementation((_t, _m, buttons?: AlertButton[]) => buttons?.at(-1)?.onPress?.());
});

const total = () => screen.getByTestId('total').props.children.map((c: unknown) =>
  typeof c === 'string' ? c : (c as { props: { children: string } }).props.children).join('').replace(/[\u2066\u2069]/g, '');
const press = async (name: string | RegExp) => {
  await fireEvent.press(screen.getByRole('button', { name }));
  await act(async () => {});
};
const open = async () => {
  await renderRouter(routes);
  await screen.findByTestId('total');
};

it('加算・Undo・手入力・Clear', async () => {
  await open();
  expect(total()).toBe('NGN 0.00');
  await press(/^Item A/);
  await press(/^Item A/);
  await press(/^Item B/);
  expect(total()).toBe('NGN 400.00');
  expect(screen.getByLabelText('Item A × 2, 200.00')).toBeTruthy();
  await press(/Back 1/);
  expect(total()).toBe('NGN 200.00');

  await press('Price');
  for (const key of ['2', '5', '0', '.', '5']) await press(key);
  await press('Add');
  expect(total()).toBe('NGN 450.50');
  await press(/Clear all/);
  expect(total()).toBe('NGN 0.00');
});

it('ボタンの追加・編集・削除', async () => {
  await open();
  await press(/Edit|Items/);
  await press(/New item/);
  await press(/Save/);
  expect(screen.getByText('Write a name.')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Name'), 'Water');
  await fireEvent.changeText(screen.getByLabelText('Price'), '0.1');
  await press(/Save/);
  await press(/OK/);
  await press(/^Water/);
  expect(total()).toBe('NGN 0.10');

  await press(/Items/);
  await press(/^Change item: Water/);
  await fireEvent.changeText(screen.getByLabelText('Name'), 'Tea');
  await press(/Save/);
  await press(/^Change item: Tea/);
  await press(/Delete/);
  expect(screen.queryByRole('button', { name: /Tea/ })).toBeNull();
});

it('言語と通貨を変更すると画面に反映され保存される', async () => {
  await open();
  await press(/Settings/);
  await press(/Language/);
  await fireEvent.changeText(screen.getByLabelText('Search language'), 'swahili');
  expect(screen.queryByRole('radio', { name: /Hausa/ })).toBeNull();
  await fireEvent.press(screen.getByRole('radio', { name: /Kiswahili/ }));
  await act(async () => {});
  expect(screen.getByText('Mipangilio')).toBeTruthy();
  await press(/Pesa/);
  await fireEvent.changeText(screen.getByLabelText('Tafuta nchi, jina au msimbo'), 'KES');
  await fireEvent.press(screen.getAllByRole('radio')[0]);
  await act(async () => {});
  await press(/Rudi/);
  expect(total()).toBe('KES 0.00');
  expect(await mockDb.all('SELECT value FROM app_settings ORDER BY key')).toEqual([{ value: 'KES' }, { value: 'sw' }]);
});
