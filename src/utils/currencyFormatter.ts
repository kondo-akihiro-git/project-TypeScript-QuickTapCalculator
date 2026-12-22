import { findCurrency } from './currencies';
import { Amount, formatAmount } from './decimal';

/** 記号は複数の通貨で重なるため、常に通貨コードを添える。例: "NGN 1,250.00" */
/** 画面では通貨コードを小さく、数字を大きく見せるために分けて使う。 */
export function formatNumber(value: Amount, currencyCode: string): string {
  return formatAmount(value, findCurrency(currencyCode).digits);
}

export function formatMoney(value: Amount, currencyCode: string): string {
  // U+2066〜2069: RTL画面でも「コード 数値」の順を保つ
  return `\u2066${currencyCode} ${formatAmount(value, findCurrency(currencyCode).digits)}\u2069`;
}
