# ポチたし電卓(QuickTap Calculator)

## アプリ概要

**品物のボタンを押すだけで合計が出る**、Android の電卓です。  
市場や小さなお店で、何が何個で合計いくらかを、そのままお客さんに読み上げられます。  
英語がはじめての人向けに、やさしい単語と同じ形の記号を使っています。通信も広告もありません。

対応: Android 7 以上  
GitHub Releases で APK を公開中です(テスト版)。

公開URL: https://github.com/kondo-akihiro-git/project-TypeScript-QuickTapCalculator/releases

</br>

主な機能
- 自分の品物ボタン(名前・値段・12色)。使っている色には品物名が出る
- 合計の下に「何が何個」の明細。位置は固定で、ボタンが動かない
- 1つ戻す、全部消す、値段の手入力
- 12言語・世界の通貨(どちらも検索できる)。アフリカと東南アジアを先に表示
- 小数の誤差が出ない計算。データは端末の中だけ

---

## 主な画面

- `合計` : 品物を押すと、合計と明細が出ます

<kbd><img width="300" alt="合計の画面" src="docs/store/screenshots/01-calculator.png" /></kbd>
</br></br>

- `品物の追加` : 色を選ぶときに、使用中の品物が分かります

<kbd><img width="300" alt="品物の追加" src="docs/store/screenshots/03-button-editor.png" /></kbd>
</br></br>

- `言語の選択` : 通貨の選択と同じ形です

<kbd><img width="300" alt="言語の選択" src="docs/store/screenshots/06-language.png" /></kbd>
</br></br>

---

## 使用技術
TypeScript / React Native / Expo(Expo Router・SQLite)/ Jest / GitHub Actions

## 開発者向け
動かし方・検証・資料の一覧は [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)、引き継ぎは [docs/HANDOFF.md](docs/HANDOFF.md) を見てください。
