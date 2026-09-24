import test from 'node:test'; import assert from 'node:assert/strict'; import { redact } from '../src/cli.mjs';
test('redacts nested sensitive keys but preserves structure', () => assert.deepEqual(redact({ user: { password: 'x' }, items: [{ token: 'y', name: 'ok' }] }), { user: { password: '[REDACTED]' }, items: [{ token: '[REDACTED]', name: 'ok' }] }));
