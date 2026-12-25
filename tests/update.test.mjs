import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fixture, snapshot, repo, cli, scriptedUI } from './support/helpers.mjs';
import { setPathAccount } from '../src/accounts.mjs';
import { checkUpdate, update, uninstall } from '../src/update.mjs';
import { readState, writeState, exists } from '../src/files.mjs';
import { managePath } from '../src/path-env.mjs';
import { runSync, findBinary } from '../src/platform.mjs';

test('update menolak sumber kotor dan tanpa konfirmasi', async t => {
  const f = await fixture(t);
  await assert.rejects(update(f.p), /konfirmasi/);
  const execute = (_file, args) => args.includes('rev-parse') ? { status: 0, stdout: repo + '\n' } : { status: 0, stdout: ' M src/cli.mjs\n' };
  await assert.rejects(checkUpdate(f.p, { git: 'git-fixture', execute }), /kotor/);
});
test('sumber hilang/tidak tercatat/tidak absolut menawarkan clone atau ZIP tanpa perubahan runtime', async t => {
  const f = await fixture(t); const state = await readState(f.p);
  const file = path.join(f.dir, 'bukan-folder'); await fs.writeFile(file, 'fixture');
  for (const sourceRoot of [path.join(f.dir, 'missing'), undefined, null, '', 'relative/source', 123, file]) {
    await writeState(f.p, { ...state, sourceRoot });
    const before = await snapshot(f.p.root);
    const execute = () => assert.fail('Git tidak boleh dijalankan');
    await assert.rejects(update(f.p, { confirmed: true, git: 'fixture-git', execute }), error => {
      assert.match(error.message, /sumber hilang\/tidak tercatat/);
      assert.match(error.message, /Clone repo atau download ZIP release/);
      assert.match(error.message, /jalankan setup dari folder itu/);
      return true;
    });
    assert.deepEqual(await snapshot(f.p.root), before);
  }
});
test('sumber ada tanpa .git ditolak sebagai ZIP sebelum Git/prompt dan runtime tetap utuh', async t => {
  const f = await fixture(t); const source = path.join(f.dir, 'archive source'); await fs.mkdir(source);
  await writeState(f.p, { ...await readState(f.p), sourceRoot: source });
  const before = await snapshot(f.p.root);
  const execute = () => assert.fail('Git tidak boleh dijalankan');
  const message = 'Instalasi ZIP/arsip tidak bisa update otomatis. Download release baru dari GitHub Releases: https://github.com/Etherveo/cdx-wrapper/releases, ekstrak, lalu jalankan setup lagi dari folder baru. Gunakan runtime yang sama agar akun, pin, dan sesi tetap tersedia. Di Windows setujui adopsi instalasi.';
  await assert.rejects(checkUpdate(f.p, { git: null, execute }), { message });
  await assert.rejects(update(f.p, { confirmed: true, git: 'fixture-git', execute }), { message });
  const result = await cli(['update'], f.env);
  assert.equal(result.code, 1); assert.ok(result.stderr.includes(message));
  assert.deepEqual(await snapshot(f.p.root), before);
});
test('pull gagal tidak mengubah app/data/state', async t => {
  const f = await fixture(t); const before = await snapshot(f.p.root);
  const execute = (_file, args) => {
    if (args.includes('rev-parse')) return { status: 0, stdout: repo + '\n' };
    if (args.includes('status')) return { status: 0, stdout: '' };
    assert.deepEqual(args.slice(-2), ['pull', '--ff-only']); return { status: 1, stdout: '' };
  };
  await assert.rejects(update(f.p, { confirmed: true, git: 'fixture-git', execute }), /Pull/);
  assert.deepEqual(await snapshot(f.p.root), before);
});
test('update migrasi config dan stop daemon hanya sekali setelah konfirmasi terpisah', async t => {
  const f = await fixture(t);
  const original = 'model = "lama"\n[features]\ncustom = false\n\n[profiles.x]\nmodel = "tetap"\n';
  await fs.writeFile(f.p.config, original);
  const execute = (_file, args) => ({ status: 0, stdout: args.includes('rev-parse') ? repo + '\n' : '' });
  const env = { ...f.env, CDX_CAPTURE: path.join(f.dir, 'capture.json') };
  const ui = scriptedUI({ confirms: [true] });
  const options = { confirmed: true, git: 'git-fixture', execute, ui, env };
  await update(f.p, options);
  assert.equal(ui.questions.length, 1);
  assert.match(ui.questions[0], /daemon.*turn aktif di terminal lain.*putus/i);
  const data = JSON.parse(await fs.readFile(env.CDX_CAPTURE));
  assert.deepEqual(data.args, ['app-server', 'daemon', 'stop']);
  assert.equal(data.home, f.p.home);
  await fs.unlink(env.CDX_CAPTURE);
  await update(f.p, options);
  assert.equal(ui.questions.length, 1);
  assert.equal(await exists(env.CDX_CAPTURE), false);
  const backups = (await fs.readdir(f.p.home)).filter(n => n.startsWith('config.toml.backup-'));
  assert.equal(backups.length, 1);
  assert.equal(await fs.readFile(path.join(f.p.home, backups[0]), 'utf8'), original);
  assert.equal(await fs.readFile(f.p.config, 'utf8'), original.replace('custom', 'daemon_auto_start = false\ncustom'));
});
test('update dari Git lokal --ff-only, config terbaru, data dan launcher utuh; tanpa jaringan', async t => {
  const f = await fixture(t); const git = findBinary('git'); assert.ok(git, 'Git diperlukan untuk tes update lokal');
  const origin = path.join(f.dir, 'origin source'), source = path.join(f.dir, 'source clone');
  await fs.mkdir(origin);
  const gitRun = (...args) => {
    const r = runSync(git, args, { env: { ...f.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: path.join(f.dir, 'no-global-config'), GIT_AUTHOR_NAME: 'CDX Fixture', GIT_AUTHOR_EMAIL: 'fixture@example.invalid', GIT_COMMITTER_NAME: 'CDX Fixture', GIT_COMMITTER_EMAIL: 'fixture@example.invalid', GIT_TERMINAL_PROMPT: '0' } });
    assert.equal(r.status, 0, 'Git fixture gagal'); return r;
  };
  for (const name of ['src', 'templates', 'package.json']) await fs.cp(path.join(repo, name), path.join(origin, name), { recursive: true });
  gitRun('init', origin); gitRun('-C', origin, 'add', '.'); gitRun('-C', origin, '-c', 'commit.gpgsign=false', 'commit', '-m', 'fixture initial');
  gitRun('clone', '--local', origin, source);
  await writeState(f.p, { ...await readState(f.p), sourceRoot: source });
  const before = { accounts: await snapshot(f.p.accounts), home: await snapshot(f.p.home), bin: await snapshot(f.p.bin), active: await fs.readFile(f.p.active, 'utf8') };
  await fs.writeFile(path.join(origin, 'src', 'new-fixture.mjs'), 'export const versionFixture = 2;\n');
  gitRun('-C', origin, 'add', '.'); gitRun('-C', origin, '-c', 'commit.gpgsign=false', 'commit', '-m', 'fixture update');
  const execute = (_file, args) => gitRun(...args);
  await update(f.p, { confirmed: true, git, execute });
  assert.ok(await exists(path.join(f.p.app, 'src', 'new-fixture.mjs')));
  assert.deepEqual(await snapshot(f.p.accounts), before.accounts); assert.deepEqual(await snapshot(f.p.home), before.home);
  assert.deepEqual(await snapshot(f.p.bin), before.bin); assert.equal(await fs.readFile(f.p.active, 'utf8'), before.active);
  await fs.writeFile(path.join(source, 'dirty.txt'), 'fixture');
  await assert.rejects(update(f.p, { confirmed: true, git, execute }), /kotor/);
});
test('uninstall default melepas marker/app/bin saja, purge perlu konfirmasi kedua', async t => {
  const f = await fixture(t); const profile = path.join(f.home, '.bashrc');
  await setPathAccount(f.p, 'beta', f.home);
  await fs.writeFile(profile, '# user PATH\n');
  const edit = await managePath(f.p, { platform: 'linux', shell: 'bash', profile });
  await writeState(f.p, { ...await readState(f.p), path: edit });
  const before = { home: await snapshot(f.p.home), accounts: await snapshot(f.p.accounts), active: await fs.readFile(f.p.active, 'utf8') };
  await assert.rejects(uninstall(f.p), /konfirmasi/);
  await assert.rejects(uninstall(f.p, { confirmed: true, purge: true }), /terpisah/);
  await uninstall(f.p, { confirmed: true, platform: 'linux' });
  assert.equal(await exists(f.p.pathAccounts), true);
  assert.equal(await exists(f.p.app), false); assert.equal(await exists(f.p.bin), false);
  assert.deepEqual(await snapshot(f.p.home), before.home); assert.deepEqual(await snapshot(f.p.accounts), before.accounts);
  assert.equal(await fs.readFile(f.p.active, 'utf8'), before.active); assert.equal(await fs.readFile(profile, 'utf8'), '# user PATH\n');
  await uninstall(f.p, { confirmed: true, purge: true, purgeConfirmed: true, platform: 'linux' });
  for (const file of [f.p.home, f.p.accounts, f.p.active, f.p.pathAccounts, f.p.state]) assert.equal(await exists(file), false);
});
test('uninstall menolak symlink runtime sebelum perubahan', { skip: process.platform === 'win32' }, async t => {
  const f = await fixture(t); const outside = path.join(f.dir, 'outside'); await fs.mkdir(outside); await fs.writeFile(path.join(outside, 'keep'), 'fixture');
  await fs.rm(f.p.app, { recursive: true }); await fs.symlink(outside, f.p.app);
  await assert.rejects(uninstall(f.p, { confirmed: true, pathManager: () => { throw new Error('tidak boleh sampai sini'); } }), /symlink/);
  assert.equal(await fs.readFile(path.join(outside, 'keep'), 'utf8'), 'fixture'); assert.ok(await exists(f.p.bin));
});
