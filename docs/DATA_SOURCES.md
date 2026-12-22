# 通貨データの出典とライセンス

| データ | 出典 | 版 | 利用条件 |
|---|---|---|---|
| 通貨コード・小数桁数 | ISO 4217 List One(保守機関 SIX) (生成時に公式から取得し、リポジトリには含めない) | 2026-09-17発行 | SIXが無料公開。XMLは再配布せず、コードと小数桁数だけを同梱 |
| 通貨名・記号・国名・地域と通貨の対応 | Unicode CLDR(`cldr-*` npm) | 49.0.0 | Unicode License v3(アプリのAbout画面に表示) |

取得元: https://www.six-group.com/en/products-services/financial-information/data-standards.html

## 廃止・変更通貨の扱い
- 一覧は現行通貨だけ(List Oneに無いもの、ファンド単位、貴金属・SDR・試験用コードは除外)。
- 保存済みの通貨が更新で一覧から消えた場合は、端末の地域から提案し直す(換算はしない)。
- 更新方法: List Oneを差し替え、CLDRを上げて `npm run data` とテストを実行。

## 翻訳
en以外の11言語は、ネイティブ話者による確認が**未実施**。特に ha・yo は公開前の確認を推奨。
