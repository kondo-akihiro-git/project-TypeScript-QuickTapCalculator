#!/bin/bash
# 署名鍵を作り、GitHub Actions の Secrets に登録する。本人が一度だけ実行する。
# 鍵とパスワードはリポジトリに入れない。紛失すると更新できなくなるので安全な場所に保管する。
set -euo pipefail

KEY="$HOME/quicktap-upload.jks"
[ -e "$KEY" ] || keytool -genkeypair -v -keystore "$KEY" -storetype PKCS12 -alias upload \
  -keyalg RSA -keysize 4096 -validity 10000 -dname "CN=QuickTap"

read -rsp "鍵のパスワードをもう一度: " PASSWORD
echo
keytool -list -keystore "$KEY" -storepass "$PASSWORD" >/dev/null

base64 < "$KEY" | gh secret set ANDROID_KEYSTORE_BASE64
printf '%s' "$PASSWORD" | gh secret set ANDROID_KEYSTORE_PASSWORD
echo "登録しました。鍵: $KEY(バックアップしてください)"
