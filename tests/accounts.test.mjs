import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fixture, scriptedUI } from './support/helpers.mjs';
import { validName, saveAccount, loadKey, listAccounts, currentAccount, useAccount, removeAccount, login, parseKey } from '../src/accounts.mjs';

test('nama portable mencegah traversal dan perangkat Windows', () => {
  for (const name of ['sailox', 'akun-kedua', 'A.b_2']) assert.ok(validName(name));
  for (const name of ['', '../a', '.hidden', 'a/b', 'CON', 'nul.txt', 'LPT1', 'a.', 'a b', 'a'.repeat(65)]) assert.equal(validName(name), false);
});
test('login injectable, use/list/current, akun atomik dan izin POSIX', async t => {
  const { p } = await fixture(t);
  const ui = scriptedUI({ confirms: [true] });
  await login(p, 'new-account', ui);
  assert.equal(await currentAccount(p), 'new-account');
  assert.deepEqual(await listAccounts(p), ['alpha', 'beta', 'new-account']);
  await useAccount(p, 'beta'); assert.equal(await currentAccount(p), 'beta');
  await assert.rejects(useAccount(p, 'missing'));
  await assert.rejects(useAccount(p, 'BETA'), /belum terdaftar/);
  const data = await fs.readdir(p.accounts); assert.equal(data.filter(f => f.endsWith('.tmp')).length, 0);
  if (process.platform !== 'win32') assert.equal((await fs.stat(path.join(p.accounts, 'new-account.env'))).mode & 0o777, 0o600);
  assert.ok(!JSON.stringify(ui.output).includes('fixture-first-key'));
});
test('overwrite perlu persetujuan, key invalid tidak tercetak atau tersimpan', async t => {
  const { p } = await fixture(t);
  const ui = scriptedUI({ confirms: [false], secrets: [] });
  assert.equal(await login(p, 'alpha', ui), false);
  assert.equal(await loadKey(p, 'alpha'), 'fixture-account-a');
  await assert.rejects(saveAccount(p, 'alpha', 'fixture-new-key'));
  for (const key of ['', 'fixture\nINJECTED=1', 'with space', 'a\rkey', '"quoted"']) await assert.rejects(saveAccount(p, 'gamma', key));
  await assert.rejects(saveAccount(p, 'ALPHA', 'fixture-new-key'));
  assert.equal(parseKey('\uFEFFXINGCHI_API_KEY="fixture-legacy"\r\n'), 'fixture-legacy');
  assert.throws(() => parseKey('XINGCHI_API_KEY=a\nXINGCHI_API_KEY=b'));
});
test('remove aktif perlu pengganti terdaftar dan konfirmasi', async t => {
  const { p } = await fixture(t);
  await assert.rejects(removeAccount(p, 'beta'));
  await assert.rejects(removeAccount(p, 'alpha', { confirmed: true }));
  await assert.rejects(removeAccount(p, 'alpha', { confirmed: true, replacement: 'missing' }));
  await removeAccount(p, 'alpha', { confirmed: true, replacement: 'beta' });
  assert.equal(await currentAccount(p), 'beta'); assert.deepEqual(await listAccounts(p), ['beta']);
});
test('akun symlink tidak diikuti', { skip: process.platform === 'win32' }, async t => {
  const { p, dir } = await fixture(t);
  const outside = path.join(dir, 'outside'); await fs.writeFile(outside, 'fixture-unrelated');
  await fs.symlink(outside, path.join(p.accounts, 'link.env'));
  await assert.rejects(loadKey(p, 'link'));
  await assert.rejects(saveAccount(p, 'link', 'fixture-key', { overwrite: true }));
  assert.equal(await fs.readFile(outside, 'utf8'), 'fixture-unrelated');
});
