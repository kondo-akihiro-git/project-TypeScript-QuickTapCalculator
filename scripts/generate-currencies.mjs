// ISO 4217 (SIX list one) + Unicode CLDR から src/data/currencies/currencies.json を生成する。
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const LANGS = ['en', 'fr', 'ar', 'sw', 'ha', 'yo', 'pt', 'fil', 'id', 'ms', 'vi', 'th'];
// 選択画面の見出し順(アフリカ → 東南アジア → よく使う → その他)。見出し内はコード順
const SEA = new Set(['BND', 'IDR', 'KHR', 'LAK', 'MMK', 'MYR', 'PHP', 'SGD', 'THB', 'VND']);
const POPULAR = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'NZD', 'INR'];
const GROUPS = ['africa', 'sea', 'popular', 'other'];
// 通貨ではない単位(SDR・貴金属・試験用など)
const EXCLUDE = new Set(['XAU', 'XAG', 'XPT', 'XPD', 'XDR', 'XSU', 'XUA', 'XTS', 'XXX', 'XBA', 'XBB', 'XBC', 'XBD', 'UYW']);
// アフリカでも使われるが地域通貨ではないもの
const GLOBAL = new Set(['USD', 'EUR', 'GBP']);

const LIST_URL = 'https://www.six-group.com/dam/download/financial-information/data-center/iso-currrency/lists/list-one.xml';
const source = new URL('./source/iso4217-list-one.xml', import.meta.url);
if (!existsSync(source)) {
  mkdirSync(new URL('./source/', import.meta.url), { recursive: true });
  writeFileSync(source, await (await fetch(LIST_URL)).text());
}
const xml = readFileSync(source, 'utf8');
const published = xml.match(/Pblshd="([^"]+)"/)[1];

const iso = new Map();
for (const [, entry] of xml.matchAll(/<CcyNtry>([\s\S]*?)<\/CcyNtry>/g)) {
  const code = entry.match(/<Ccy>(\w{3})<\/Ccy>/)?.[1];
  const units = entry.match(/<CcyMnrUnts>(\d+)<\/CcyMnrUnts>/)?.[1];
  if (!code || units === undefined || EXCLUDE.has(code) || entry.includes('IsFund="true"')) continue;
  const name = entry.match(/<CcyNm[^>]*>([^<]+)<\/CcyNm>/)[1];
  iso.set(code, { digits: Number(units), name });
}

const supplemental = (file) => require(`cldr-core/supplemental/${file}.json`).supplemental;
const regionData = supplemental('currencyData').currencyData.region;
const containment = supplemental('territoryContainment').territoryContainment;

const africa = new Set();
const walk = (id) => {
  for (const child of containment[id]?._contains ?? []) {
    if (/^[A-Z]{2}$/.test(child)) africa.add(child);
    else walk(child);
  }
};
walk('002');

const territoryNames = Object.fromEntries(
  LANGS.map((l) => [l, require(`cldr-localenames-full/main/${l}/territories.json`).main[l].localeDisplayNames.territories]),
);
const currencyNames = Object.fromEntries(
  LANGS.map((l) => [l, require(`cldr-numbers-full/main/${l}/currencies.json`).main[l].numbers.currencies]),
);

const regions = {};
for (const [region, list] of Object.entries(regionData)) {
  if (!/^[A-Z]{2}$/.test(region) || !territoryNames.en[region]) continue;
  for (const item of list) {
    const [code, info] = Object.entries(item)[0];
    if (info._tender === 'false' || (info._to && info._to < published) || (info._from && info._from > published)) continue;
    if (!iso.has(code)) continue;
    // CLDRは現行通貨を新しい順に並べるので先頭が既定の通貨になる
    regions[region] ??= { currencies: [] };
    regions[region].currencies.push(code);
  }
}
regions.LS?.currencies.sort((a) => (a === 'LSL' ? -1 : 1));
for (const [region, value] of Object.entries(regions)) {
  value.names = Object.fromEntries(LANGS.map((l) => [l, territoryNames[l][region] ?? territoryNames.en[region]]));
}

const currencies = [...iso.entries()].map(([code, { digits, name }]) => {
  const en = currencyNames.en[code] ?? {};
  const used = Object.keys(regions).filter((r) => regions[r].currencies.includes(code));
  const inAfrica = !GLOBAL.has(code) && used.some((r) => africa.has(r));
  const group = inAfrica ? 'africa' : SEA.has(code) ? 'sea' : POPULAR.includes(code) ? 'popular' : 'other';
  return {
    code,
    digits,
    symbol: en['symbol-alt-narrow'] ?? en.symbol ?? code,
    regions: used,
    group,
    names: Object.fromEntries(LANGS.map((l) => [l, currencyNames[l][code]?.displayName ?? en.displayName ?? name])),
  };
});

const rank = (c) => (c.group === 'popular' ? POPULAR.indexOf(c.code) : 0);
currencies.sort((a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group) || rank(a) - rank(b) || a.code.localeCompare(b.code));

const cldr = require('cldr-core/package.json').version;
writeFileSync(
  new URL('../src/data/currencies/currencies.json', import.meta.url),
  JSON.stringify({ isoPublished: published, cldrVersion: cldr, currencies, regions }) + '\n',
);
console.log(`${currencies.length} currencies, ${Object.keys(regions).length} regions, ISO ${published}, CLDR ${cldr}`);
