# json-redactor

構造化ログやデバッグ出力から、パスワード・トークン・Cookieなどのキーを再帰的に秘匿化する小さなJSON CLIです。

既定の対象には`access_token`、`refresh_token`、`api_key`、`x-api-key`、`authorization`、`proxy-authorization`、`client_secret`なども含みます。キー名は大文字小文字と`_`・`-`の違いを無視して比較します。JSONは標準入力またはファイルパスから読み込めます。

```bash
echo '{"user":{"token":"secret"}}' | node src/cli.mjs
pnpm test
```
