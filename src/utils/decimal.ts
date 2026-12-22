/** 金額は小数4桁の固定小数(bigint)で扱い、浮動小数点を使わない。 */
export const SCALE_DIGITS = 4;
export const MAX_INTEGER_DIGITS = 12;
const SCALE = BigInt(10) ** BigInt(SCALE_DIGITS);

export type Amount = bigint;
export const ZERO: Amount = BigInt(0);

/** 正の金額だけを受け付ける。不正な入力は null。 */
export function parseAmount(input: string): Amount | null {
  let text = input.trim();
  // 小数点にカンマを使う言語向け。"1,000" は桁区切りと区別できないので拒否する。
  if (/^\d+,(\d{1,2}|\d{4})$/.test(text)) text = text.replace(',', '.');
  const match = /^(\d*)(?:\.(\d*))?$/.exec(text);
  if (!match) return null;
  const integer = match[1] ?? '';
  const fraction = match[2] ?? '';
  if (integer === '' && fraction === '') return null;
  if (integer.replace(/^0+/, '').length > MAX_INTEGER_DIGITS || fraction.length > SCALE_DIGITS) return null;
  const value = BigInt(integer || '0') * SCALE + BigInt(fraction.padEnd(SCALE_DIGITS, '0'));
  return value > ZERO ? value : null;
}

function split(value: Amount): [integer: string, fraction: string] {
  return [(value / SCALE).toString(), (value % SCALE).toString().padStart(SCALE_DIGITS, '0')];
}

/** 保存用の正規化した10進文字列 */
export function toDecimalString(value: Amount): string {
  const [integer, fraction] = split(value);
  const trimmed = fraction.replace(/0+$/, '');
  return trimmed ? `${integer}.${trimmed}` : integer;
}

/** 表示用。通貨の小数桁数までゼロ埋めし、それより細かい値は丸めずに残す。 */
export function formatAmount(value: Amount, currencyDigits: number): string {
  const [integer, fraction] = split(value);
  const shown = fraction.replace(/0+$/, '').padEnd(currencyDigits, '0');
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return shown ? `${grouped}.${shown}` : grouped;
}
