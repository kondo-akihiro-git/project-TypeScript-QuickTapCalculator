# 開発ガイド

## 動かし方
Node 22 と JDK 17 以上が必要。

```bash
npm install
```

```bash
npm test
```

```bash
npm run typecheck
```

## 画面検証(エミュレーター)
APK を入れて機内モードにしてから実行する(アプリのデータは消える)。

```bash
python3 scripts/e2e_android.py
```

## APK のローカルビルド
`android/` は生成物(Git 管理外)。

```bash
npx expo prebuild -p android
```

```bash
cd android && ./gradlew assembleRelease
```

出力: `android/app/build/outputs/apk/release/app-release.apk`(テスト用の署名)。

## CI/CD(GitHub Actions)
- push / PR: 型検査、テスト、確認用 APK
- `v1.0.0` 形式のタグ: Releases に APK を添付([RELEASE.md](RELEASE.md))

## ブランチ運用
Issue を作る → ブランチ → PR(`Closes #N`)→ CI が通ったら `main` にマージ。

## 構成
| 場所 | 内容 |
|---|---|
| `src/app/` | 画面 |
| `src/components/` | 部品 |
| `src/features/` | 計算・品物・設定。有料版の分岐は `entitlements.ts` |
| `src/data/` | 翻訳と通貨データ(`npm run data` で再生成) |
| `scripts/` | データ・画像の生成、結合テスト、鍵の登録 |

## 資料
[仕様](SPEC.md) / [計画](PLAN.md) / [通貨データの出典](DATA_SOURCES.md) / [ストア掲載文](store/listing.md)
