# json-redactor

構造化ログやデバッグ出力から、パスワード・トークン・Cookieなどのキーを再帰的に秘匿化する小さなJSON CLIです。

```bash
echo '{"user":{"token":"secret"}}' | node src/cli.mjs
pnpm test
```
