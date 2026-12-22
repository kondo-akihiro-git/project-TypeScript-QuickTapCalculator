import type { Database } from '../../database/database';
import { isLanguageCode, LanguageCode } from '../../i18n';
import { isCurrencyCode } from '../../utils/currencies';

export type Settings = {
  currencyCode: string;
  languageCode: LanguageCode;
};

export async function loadSettings(db: Database, suggestedCurrency: string): Promise<Settings> {
  const rows = await db.all<{ key: string; value: string }>('SELECT key, value FROM app_settings');
  const stored = new Map(rows.map((r) => [r.key, r.value]));
  const currency = stored.get('currency_code');
  const language = stored.get('language_code');
  const settings: Settings = {
    currencyCode: currency && isCurrencyCode(currency) ? currency : suggestedCurrency,
    languageCode: language && isLanguageCode(language) ? language : 'en',
  };
  // 提案した通貨は初回に保存し、後で端末の地域が変わっても変えない
  if (!currency) await saveSetting(db, 'currencyCode', settings.currencyCode);
  return settings;
}

const KEYS: Record<keyof Settings, string> = {
  currencyCode: 'currency_code',
  languageCode: 'language_code',
};

export function saveSetting<K extends keyof Settings>(db: Database, key: K, value: Settings[K]): Promise<void> {
  return db.run(
    'INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    KEYS[key], value,
  );
}
