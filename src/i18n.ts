import ar from './data/locales/ar.json';
import en from './data/locales/en.json';
import fil from './data/locales/fil.json';
import fr from './data/locales/fr.json';
import ha from './data/locales/ha.json';
import id from './data/locales/id.json';
import ms from './data/locales/ms.json';
import pt from './data/locales/pt.json';
import sw from './data/locales/sw.json';
import th from './data/locales/th.json';
import vi from './data/locales/vi.json';
import yo from './data/locales/yo.json';

export type TranslationKey = keyof typeof en;

export const LOCALES = { en, ar, fr, ha, sw, yo, pt, fil, id, ms, th, vi } satisfies Record<string, Record<TranslationKey, string>>;
export type LanguageCode = keyof typeof LOCALES;

/** 各言語を自身の表記で表示する */
export const LANGUAGE_NAMES: Record<LanguageCode, string> = {
  en: 'English',
  ar: 'العربية',
  fr: 'Français',
  ha: 'Hausa',
  sw: 'Kiswahili',
  yo: 'Èdè Yorùbá',
  pt: 'Português',
  fil: 'Filipino',
  id: 'Bahasa Indonesia',
  ms: 'Bahasa Melayu',
  th: 'ไทย',
  vi: 'Tiếng Việt',
};

/** 英語名でも検索できるようにする */
export const LANGUAGE_ENGLISH_NAMES: Record<LanguageCode, string> = {
  en: 'English', ar: 'Arabic', fr: 'French', ha: 'Hausa', sw: 'Swahili', yo: 'Yoruba', pt: 'Portuguese',
  fil: 'Filipino Tagalog', id: 'Indonesian', ms: 'Malay', th: 'Thai', vi: 'Vietnamese',
};

/** 大文字小文字と声調記号を無視して、自称・英語名・コードで探す */
export function matchesLanguage(code: LanguageCode, query: string): boolean {
  const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const q = plain(query.trim());
  return !q || [LANGUAGE_NAMES[code], LANGUAGE_ENGLISH_NAMES[code], code].some((name) => plain(name).includes(q));
}

/** 選択画面の固定順。見出し内は自称のアルファベット順(ラテン文字以外は後ろ)。 */
export const LANGUAGE_SECTIONS: { title: TranslationKey | null; codes: LanguageCode[] }[] = [
  { title: null, codes: ['en'] },
  { title: 'regionAfrica', codes: ['yo', 'fr', 'ha', 'sw', 'pt', 'ar'] },
  { title: 'regionSea', codes: ['id', 'ms', 'fil', 'vi', 'th'] },
];

export function isLanguageCode(code: string): code is LanguageCode {
  return Object.prototype.hasOwnProperty.call(LOCALES, code);
}

export const isRtl = (language: LanguageCode) => language === 'ar';

export type Translate = (key: TranslationKey, params?: Record<string, string>) => string;

export function translator(language: LanguageCode): Translate {
  return (key, params) =>
    LOCALES[language][key].replace(/\{(\w+)\}/g, (match, name: string) => params?.[name] ?? match);
}
