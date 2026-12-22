# ポチたし電卓 / QuickTap Calculator

登録したボタンを押すだけで合計できる、オフライン専用のAndroid電卓。広告なし。
仕様: [docs/SPEC.md](docs/SPEC.md) / 計画: [docs/PLAN.md](docs/PLAN.md)

## 開発
Node 22 と JDK 17以上が必要。

```bash
npm install
```

```bash
npm test
```

```bash
npm run typecheck
```

エミュレーターの結合テスト(APKを入れて機内モードにしてから。アプリのデータは消える):

```bash
python3 scripts/e2e_android.py
```

## リリースAPKのローカルビルド
`android/` は生成物(Git管理外)。

```bash
npx expo prebuild -p android
```

```bash
cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
```

出力: `android/app/build/outputs/apk/release/app-release.apk`。
署名はデバッグ鍵なので**配布用ではない**。公開する場合は専用の署名鍵を作り(リポジトリに入れない)、
`./gradlew bundleRelease` でAABを作る。全CPU向けは `-PreactNativeArchitectures` を外す。

## データと素材
- 通貨データの再生成: `npm run data`([出典](docs/DATA_SOURCES.md))
- アイコン・スプラッシュの再生成: `node scripts/generate-assets.mjs`
- 公開用の文面・画像: [docs/store/](docs/store/listing.md)
- CI/CDとストア公開: [docs/RELEASE.md](docs/RELEASE.md)

## 有料版を足す場合
分岐点は `src/features/entitlements.ts` の1か所。購入状態は Google Play の購入情報から作る。

## 仕様からの変更(2026-12-22の依頼)
音と振動は削除。言語に東南アジア5言語を追加(計12)。通貨はアフリカ → 東南アジア → よく使う → その他の固定順。
ボタンは淡い12色(色相順)で、使用中の色に品物名を表示。合計の下に内訳を表示。

## 未確認・未実施
- Android実機、TalkBack、en以外の翻訳のネイティブ確認
- 署名鍵の登録とGoogle Playへの申請
