import { breakdown, calculatorReducer, initialCalculator, total } from '../features/calculator/calculatorLogic';
import type { CalculatorAction } from '../features/calculator/calculatorTypes';
import { LANGUAGE_SECTIONS, LOCALES, LanguageCode, translator } from '../i18n';
import { CURRENCIES, findCurrency, searchCurrencies, suggestCurrency } from '../utils/currencies';
import { formatMoney } from '../utils/currencyFormatter';
import { formatAmount, parseAmount, toDecimalString } from '../utils/decimal';

const add = (text: string): CalculatorAction => ({ type: 'add', entry: { amount: parseAmount(text)! } });
const undo: CalculatorAction = { type: 'undo' };
const clear: CalculatorAction = { type: 'clear' };
const run = (...actions: CalculatorAction[]) =>
  toDecimalString(total(actions.reduce(calculatorReducer, initialCalculator)));

describe('計算(仕様14.1)', () => {
  it.each([
    ['100を1回', [add('100')], '100'],
    ['100を2回', [add('100'), add('100')], '200'],
    ['100と200', [add('100'), add('200')], '300'],
    ['100,200,300', [add('100'), add('200'), add('300')], '600'],
    ['100加算後Undo', [add('100'), undo], '0'],
    ['100,200後Undo', [add('100'), add('200'), undo], '100'],
    ['100加算後Clear', [add('100'), clear], '0'],
    ['0.1+0.2', [add('0.1'), add('0.2')], '0.3'],
    ['空でUndo', [undo, undo], '0'],
    ['複数回Undo', [add('1'), add('2'), add('3'), undo, undo], '1'],
  ])('%s', (_, actions, expected) => expect(run(...actions)).toBe(expected));

  it('何が何個かをまとめ、Undoで減る', () => {
    const item = (name: string, amount: string): CalculatorAction =>
      ({ type: 'add', entry: { id: name, name, amount: parseAmount(amount)! } });
    const state = [item('A', '1'), item('B', '2'), item('A', '1'), add('5'), item('B', '2'), undo]
      .reduce(calculatorReducer, initialCalculator);
    expect(breakdown(state).map((l) => [l.name, l.count])).toEqual([['A', 2], ['B', 1], [undefined, 1]]);
  });

  it('大きな金額と多数の加算でも誤差がない', () => {
    expect(run(...Array(1000).fill(add('999999999999.9999')))).toBe('999999999999999.9');
  });

  it.each(['', '0', '0.0000', '-5', 'abc', '1e3', '1.23456', '1,000', '1.2.3', '.', '1234567890123'])(
    '不正値 %p は拒否する', (text) => expect(parseAmount(text)).toBeNull(),
  );

  it.each([['1,5', '1.5'], ['.5', '0.5'], ['5.', '5'], ['007', '7'], [' 12 ', '12']])(
    '%p は %p', (text, expected) => expect(toDecimalString(parseAmount(text)!)).toBe(expected),
  );
});

describe('通貨(仕様14.2)', () => {
  it.each(['NGN', 'KES', 'GHS', 'ZAR', 'XOF', 'XAF', 'USD', 'EUR', 'JPY', 'ZWG', 'XCG'])('%s を選択できる', (code) => {
    expect(searchCurrencies(code, 'en')[0].code).toBe(code);
  });

  it('小数桁数が ISO 4217 に従う', () => {
    expect(Object.fromEntries(['USD', 'NGN', 'JPY', 'UGX', 'RWF', 'XOF', 'TND', 'KWD'].map((c) => [c, findCurrency(c).digits])))
      .toEqual({ USD: 2, NGN: 2, JPY: 0, UGX: 0, RWF: 0, XOF: 0, TND: 3, KWD: 3 });
  });

  it('廃止通貨と通貨でない単位は出さない', () => {
    const codes = new Set(CURRENCIES.map((c) => c.code));
    for (const code of ['ZWL', 'BGN', 'HRK', 'SLL', 'CUC', 'XAU', 'XXX', 'USN']) expect(codes.has(code)).toBe(false);
    expect(codes.size).toBe(CURRENCIES.length);
  });

  it('アフリカ → 東南アジア → よく使う → その他の固定順', () => {
    const order = ['africa', 'sea', 'popular', 'other'];
    const groups = CURRENCIES.map((c) => order.indexOf(c.group));
    expect(groups).toEqual([...groups].sort());
    for (const group of ['africa', 'sea', 'other']) {
      const codes = CURRENCIES.filter((c) => c.group === group).map((c) => c.code);
      expect(codes).toEqual([...codes].sort());
    }
    expect(CURRENCIES.filter((c) => c.group === 'popular').map((c) => c.code)).toEqual(['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'NZD', 'INR']);
  });

  it('言語の選択一覧は全言語を1回ずつ含む', () => {
    expect(LANGUAGE_SECTIONS.flatMap((s) => s.codes).sort()).toEqual(Object.keys(LOCALES).sort());
  });

  it('国名・通貨名・コードで検索できる', () => {
    for (const query of ['Nigeria', 'naira', 'ngn']) {
      expect(searchCurrencies(query, 'en').map((c) => c.code)).toContain('NGN');
    }
    expect(searchCurrencies('cote d', 'en').map((c) => c.code)).toContain('XOF');
    expect(searchCurrencies('نيجيريا', 'ar').map((c) => c.code)).toContain('NGN');
    expect(searchCurrencies('zzzz', 'en')).toEqual([]);
  });

  it('端末の地域から提案し、なければUSD', () => {
    expect(suggestCurrency({ regionCode: 'KE' })).toBe('KES');
    expect(suggestCurrency({ currencyCode: 'GHS', regionCode: 'US' })).toBe('GHS');
    expect(suggestCurrency({ currencyCode: 'ZWL', regionCode: 'ZW' })).toBe('ZWG');
    expect(suggestCurrency({})).toBe('USD');
    expect(suggestCurrency(undefined)).toBe('USD');
  });

  it('表示形式', () => {
    const plain = (text: string) => text.replace(/[\u2066\u2069]/g, '');
    expect(plain(formatMoney(parseAmount('1250')!, 'USD'))).toBe('USD 1,250.00');
    expect(plain(formatMoney(parseAmount('1250')!, 'JPY'))).toBe('JPY 1,250');
    expect(formatAmount(parseAmount('0.125')!, 2)).toBe('0.125');
    expect(formatAmount(parseAmount('1234567.5')!, 0)).toBe('1,234,567.5');
  });
});

describe('言語(仕様14.3)', () => {
  const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

  it.each(Object.keys(LOCALES) as LanguageCode[])('%s は全キーと差し込み位置が揃っている', (language) => {
    expect(Object.keys(LOCALES[language]).sort()).toEqual(Object.keys(LOCALES.en).sort());
    for (const [key, text] of Object.entries(LOCALES[language])) {
      expect(text).not.toBe('');
      expect(placeholders(text)).toEqual(placeholders(LOCALES.en[key as keyof typeof LOCALES.en]));
    }
  });

  it('差し込み', () => expect(translator('en')('deleteConfirm', { name: '$& Tea' })).toBe('Delete "$& Tea"?'));
});
