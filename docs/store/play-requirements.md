# Google Play 公開要件チェック(2026-12-22確認)

| 項目 | 状態 |
|---|---|
| 対象API: 新規アプリは API 36 以上([公式](https://support.google.com/googleplay/android-developer/answer/11926878)) | 対応(ビルドしたAPKは targetSdkVersion 36) |
| 配布形式 AAB・専用署名鍵 | CIで作成([手順](../RELEASE.md))。署名鍵は未登録 |
| Data safety | 「収集するデータなし・共有なし」 |
| 広告 / アプリ内購入 | なし / なし |
| コンテンツレーティング | 質問票は全て「いいえ」で全年齢の想定(判定はConsoleで行う) |
| 対象ユーザー | 13歳以上を推奨(子ども向けにしない) |
| プライバシーポリシー | [公開URL](https://github.com/kondo-akihiro-git/project-TypeScript-QuickTapCalculator/blob/main/docs/store/privacy-policy.md) |
| 新しい個人アカウントは公開前にテスター12人・14日間のクローズドテストが必要([公式](https://support.google.com/googleplay/android-developer/answer/14151465)) | 未実施 |

Consoleの登録・本人確認・規約同意・公開操作は本人のみが行う(未実施)。
