import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const cli = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'cli.js');
const run = (...args) => execFileSync('node', [cli, ...args], { encoding: 'utf8' });

test('list 2026 --json returns 18 holidays', () => {
  const list = JSON.parse(run('list', '2026', '--json'));
  assert.equal(list.length, 18);
  assert.equal(list[0].date, '2026-01-01');
});

test('check 2026-09-22 --json reports the citizens holiday', () => {
  const r = JSON.parse(run('check', '2026-09-22', '--json'));
  assert.equal(r.holiday, true);
  assert.equal(r.name, '国民の休日');
  assert.equal(r.businessDay, false);
});

test('add 2026-09-18 1 prints 2026-09-24', () => {
  assert.equal(run('add', '2026-09-18', '1').trim(), '2026-09-24');
});

test('count uses (from, to] semantics: Aug 31 → Sep 30 covers all of September (19)', () => {
  assert.equal(run('count', '2026-08-31', '2026-09-30').trim(), '19');
  // the start date itself is never counted
  assert.equal(run('count', '2026-09-01', '2026-09-30').trim(), '18');
});

test('unknown command exits with code 2', () => {
  assert.throws(() => run('bogus'), (err) => err.status === 2);
});
