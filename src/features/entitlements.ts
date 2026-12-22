/**
 * 有料版を追加する場合の唯一の分岐点。現在は無料版のみで制限なし。
 * 追加時は Google Play の購入情報から値を作る(端末内のフラグだけで判定しない)。
 */
export type Entitlements = { maxButtons: number };

export const FREE_ENTITLEMENTS: Entitlements = { maxButtons: Number.POSITIVE_INFINITY };
