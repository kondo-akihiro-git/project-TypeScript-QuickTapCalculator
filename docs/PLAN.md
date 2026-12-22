# 実装計画(ポチたし電卓 / QuickTap Calculator)

仕様: [SPEC.md](SPEC.md)

## 技術判断
- Expo(安定版SDK) + Expo Router + TypeScript。パッケージ名 `com.pochitashi.quicktap`(公開後は変更不可)。
- 金額は BigInt の固定小数(小数4桁)。保存は10進文字列。
- 通貨データは ISO 4217 と Unicode CLDR から生成して同梱。
- 翻訳は JSON + 自前の `t()`。RTLはルートの `direction` で切替(再起動不要)。
- DBは薄いインターフェース越し。テストは `node:sqlite` で実SQLを検証。
- 課金は未実装。上限は `features/entitlements` の1か所に置き、後から差し替える(現状は無制限)。
- リリースビルドは INTERNET 権限を除去。

## 工程
1. 環境構築
2. 計算画面(加算・Undo・Clear)
3. ボタン管理(SQLite)
4. 通貨・多言語・RTL
5. テンキー入力・設定・音・振動・初回起動
6. テスト・型検査・Androidビルド・エミュレーター(機内モード)
7. アイコン・スプラッシュ・ストア文面・プライバシーポリシー
