import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFile, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { redact } from '../src/cli.mjs';

test('redacts nested sensitive keys but preserves structure', () => {
  assert.deepEqual(
    redact({ user: { password: 'x' }, items: [{ token: 'y', name: 'ok' }] }),
    { user: { password: '[REDACTED]' }, items: [{ token: '[REDACTED]', name: 'ok' }] },
  );
});

test('redacts common secret-key variants case-insensitively', () => {
  assert.deepEqual(
    redact({
      access_token: 'a',
      refreshToken: 'b',
      apiKey: 'c',
      'x-api-key': 'd',
      'proxy-authorization': 'e',
      'client-secret': 'f',
      nested: [{ session_token: 'g', name: 'visible' }],
    }),
    {
      access_token: '[REDACTED]',
      refreshToken: '[REDACTED]',
      apiKey: '[REDACTED]',
      'x-api-key': '[REDACTED]',
      'proxy-authorization': '[REDACTED]',
      'client-secret': '[REDACTED]',
      nested: [{ session_token: '[REDACTED]', name: 'visible' }],
    },
  );
});

test('normalizes custom keys across underscores and hyphens', () => {
  assert.deepEqual(redact({ 'audit-key': 'private', public: 'safe' }, ['audit_key']), {
    'audit-key': '[REDACTED]',
    public: 'safe',
  });
});

test('CLI reads stdin and file paths when the script path contains spaces', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'json redactor '));
  const cliPath = join(directory, 'json redactor cli.mjs');
  const inputPath = join(directory, 'input file.json');
  const input = { apiKey: 'synthetic-secret', visible: true };
  const expected = `${JSON.stringify({ apiKey: '[REDACTED]', visible: true }, null, 2)}\n`;

  try {
    await copyFile(fileURLToPath(new URL('../src/cli.mjs', import.meta.url)), cliPath);
    await writeFile(inputPath, JSON.stringify(input));

    const stdinResult = spawnSync(process.execPath, [cliPath], { encoding: 'utf8', input: JSON.stringify(input) });
    const fileResult = spawnSync(process.execPath, [cliPath, inputPath], { encoding: 'utf8' });

    assert.equal(stdinResult.status, 0, stdinResult.stderr);
    assert.equal(stdinResult.stdout, expected);
    assert.equal(fileResult.status, 0, fileResult.stderr);
    assert.equal(fileResult.stdout, expected);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
