# リリース手順

## 自動で行うこと(GitHub Actions)
- push / PR: 型検査、テスト、確認用APKのビルド(`ci.yml`)
- `v1.0.0` 形式のタグ: テスト → 署名付きAAB → GitHub Releaseに添付 → Play内部テストへ送信(`release.yml`)

## 最初の一度だけ、本人が行うこと
1. 署名鍵を作って登録する: `bash scripts/setup-release-secrets.sh`
2. Play Console のデベロッパーアカウント(本人確認と規約同意は本人のみ)
3. Play Console でアプリを作成し、[storeの文面と画像](store/listing.md)、[公開要件](store/play-requirements.md)の回答を入力
4. 最初のAABだけは Console の画面からアップロードする(APIは登録済みのアプリが対象)
5. サービスアカウントを作り、Console でリリース権限を付けて、JSONを Secrets の `PLAY_SERVICE_ACCOUNT_JSON` に登録

## 2回目以降
```bash
git tag v1.0.1
git push origin v1.0.1
```
内部テストから製品版への昇格と公開は、Console で本人が行う。
