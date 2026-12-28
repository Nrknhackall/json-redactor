import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_KEYS = [
  'password',
  'token',
  'secret',
  'authorization',
  'proxy_authorization',
  'cookie',
  'set_cookie',
  'access_token',
  'refresh_token',
  'id_token',
  'api_key',
  'x_api_key',
  'client_secret',
  'private_key',
  'auth_token',
  'session_token',
  'credentials',
];

function normalizeKey(key) {
  return key.toLowerCase().replace(/[-_]/g, '');
}

export function redact(value, keys = DEFAULT_KEYS, replacement = '[REDACTED]') {
  const sensitiveKeys = new Set(keys.map(normalizeKey));

  if (Array.isArray(value)) {
    return value.map((item) => redact(item, keys, replacement));
  }
  if (!value || typeof value !== 'object') {
    return value;
  }

  return Object.fromEntries(
    Object.entries(value).map(([key, child]) => [
      key,
      sensitiveKeys.has(normalizeKey(key)) ? replacement : redact(child, keys, replacement),
    ]),
  );
}

async function readStdin() {
  process.stdin.setEncoding('utf8');
  let input = '';
  for await (const chunk of process.stdin) input += chunk;
  return input;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const input = process.argv[2] ? await readFile(process.argv[2], 'utf8') : await readStdin();
  process.stdout.write(JSON.stringify(redact(JSON.parse(input)), null, 2) + '\n');
}
