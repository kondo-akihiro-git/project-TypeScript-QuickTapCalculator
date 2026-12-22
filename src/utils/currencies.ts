import data from '../data/currencies/currencies.json';
import type { LanguageCode } from '../i18n';

export type Currency = {
  code: string;
  digits: number;
  symbol: string;
  regions: string[];
  group: string;
  names: Record<string, string>;
};
type Region = { currencies: string[]; names: Record<string, string> };

export const CURRENCY_GROUPS = ['africa', 'sea', 'popular', 'other'] as const;
export const CURRENCIES: Currency[] = data.currencies;
const REGIONS: Record<string, Region> = data.regions;
const BY_CODE = new Map(CURRENCIES.map((c) => [c.code, c]));
export const DEFAULT_CURRENCY = 'USD';

export function isCurrencyCode(code: string): boolean {
  return BY_CODE.has(code);
}

export function findCurrency(code: string): Currency {
  return BY_CODE.get(code) ?? BY_CODE.get(DEFAULT_CURRENCY)!;
}

export function regionNames(currency: Currency, language: LanguageCode): string[] {
  return currency.regions.map((r) => REGIONS[r].names[language]);
}

/** 端末の地域情報から初期通貨を提案する(ユーザーはいつでも変更できる)。 */
export function suggestCurrency(locale?: { currencyCode?: string | null; regionCode?: string | null }): string {
  const fromRegion = locale?.regionCode ? REGIONS[locale.regionCode]?.currencies[0] : undefined;
  const fromDevice = locale?.currencyCode;
  if (fromDevice && isCurrencyCode(fromDevice)) return fromDevice;
  return fromRegion ?? DEFAULT_CURRENCY;
}

const fold = (text: string) =>
  text.normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g, '').toLowerCase();

const INDEX = new Map<string, string>();

function haystack(currency: Currency, language: LanguageCode): string {
  const key = `${language}:${currency.code}`;
  let value = INDEX.get(key);
  if (value === undefined) {
    value = fold(
      [
        currency.code,
        currency.symbol,
        currency.names[language],
        currency.names.en,
        ...regionNames(currency, language),
        ...regionNames(currency, 'en'),
      ].join('\n'),
    );
    INDEX.set(key, value);
  }
  return value;
}

/** 国名・通貨名・コード・記号で検索する。並び順は一覧と同じで固定。 */
export function searchCurrencies(query: string, language: LanguageCode): Currency[] {
  const q = fold(query.trim());
  if (!q) return CURRENCIES;
  return CURRENCIES.filter((c) => haystack(c, language).includes(q));
}
