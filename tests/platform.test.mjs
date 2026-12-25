import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { detectPlatform, detectShell, findBinary, pathContains, quoteCmdArg, spawnSpec, runSync } from '../src/platform.mjs';
import { editProfile, editWindowsPath, managePath, profilePath, windowsUserPath, configurePath } from '../src/path-env.mjs';
import { readState } from '../src/files.mjs';
import { getPaths, normalizePinPath, findPinnedAccount } from '../src/paths.mjs';
import { fixture, cli, repo } from './support/helpers.mjs';
import { spawn } from 'node:child_process';

test('platform, shell, root deterministik', () => {
  for (const p of ['win32', 'linux', 'darwin']) assert.equal(detectPlatform(p), p);
  assert.throws(() => detectPlatform('android'));
  assert.equal(detectShell({ SHELL: '/bin/fish' }, 'linux'), 'fish');
  assert.equal(detectShell({}, 'darwin'), 'zsh'); assert.equal(detectShell({}, 'win32'), 'cmd');
  assert.throws(() => getPaths({ env: { CDX_ROOT: path.parse(process.cwd()).root } }));
  assert.equal(profilePath('/fixture', 'bash', {}, 'darwin'), path.join('/fixture', '.bash_profile'));
});
test('pin absolut POSIX, drive Windows, UNC dan batas komponen folder', () => {
  const windows = new Map([
    [normalizePinPath('C:\\', 'win32'), 'root'],
    [normalizePinPath('c:/Repo/./tools/../', 'win32'), 'repo'],
    [normalizePinPath('C:\\Repo\\Tools\\', 'win32'), 'nested'],
    [normalizePinPath('\\\\Server\\Share\\Work', 'win32'), 'network']
  ]);
  assert.equal(findPinnedAccount(windows, 'C:\\repo\\TOOLS\\src', 'win32'), 'nested');
  assert.equal(findPinnedAccount(windows, 'c:/Repo/Lib', 'win32'), 'repo');
  assert.equal(findPinnedAccount(windows, 'c:/Repo-old', 'win32'), 'root');
  assert.equal(findPinnedAccount(windows, 'D:\\repo', 'win32'), null);
  assert.equal(findPinnedAccount(windows, '\\\\server\\share\\work\\src', 'win32'), 'network');
  for (const folder of ['C:repo', '\\repo', 'repo']) assert.throws(() => normalizePinPath(folder, 'win32'));
  const posix = new Map([['/', 'root'], [normalizePinPath('/Repo/./lib/../', 'linux'), 'repo']]);
  assert.equal(findPinnedAccount(posix, '/Repo/lib', 'linux'), 'repo');
  assert.equal(findPinnedAccount(posix, '/repo/lib', 'linux'), 'root');
  assert.equal(findPinnedAccount(posix, '/Repo-other', 'linux'), 'root');
});
test('PATH manual menyimpan profile untuk uninstall dan mempertahankan mode file', async t => {
  const f = await fixture(t);
  const profile = path.join(f.home, '.bashrc'); await fs.writeFile(profile, '# fixture\n', { mode: 0o600 });
  await configurePath(f.p, { platform: 'linux', shell: 'bash', profile });
  assert.equal((await readState(f.p)).path.file, profile);
  if (process.platform !== 'win32') assert.equal((await fs.stat(profile)).mode & 0o777, 0o600);
});
test('discovery PATH, override, ekstensi Windows, tolak rekursi cdx', async t => {
  const f = await fixture(t, { initialized: false });
  assert.equal(findBinary('codex', { env: { PATH: f.bin } }), f.binary);
  assert.equal(findBinary('codex', { env: { PATH: '', CDX_CODEX_BIN: f.binary } }), f.binary);
  assert.equal(findBinary('codex', { env: { PATH: '', CDX_CODEX_BIN: path.join(repo, 'cdx') } }), null);
  for (const ext of ['exe', 'cmd', 'bat']) {
    const dir = path.join(f.dir, ext); await fs.mkdir(dir); const target = path.join(dir, 'codex.' + ext); await fs.writeFile(target, 'fixture');
    assert.equal(findBinary('codex', { platform: 'win32', env: { PATH: dir } }), target);
  }
  assert.equal(findBinary('codex', { env: { PATH: f.bin }, exclude: [f.binary] }), null);
});
test('quoting batch punya lapis cmd dan CRT; reject ekspansi variabel', () => {
  assert.equal(quoteCmdArg('two words'), '^^^"two^^^ words^^^"');
  assert.equal(quoteCmdArg(''), '^^^"^^^"');
  assert.equal(quoteCmdArg('a&b'), '^^^"a^^^&b^^^"');
  assert.equal(quoteCmdArg('a"b'), '^^^"a\\^^^"b^^^"');
  assert.equal(quoteCmdArg('tail\\'), '^^^"tail\\\\^^^"');
  for (const arg of ['%PATH%', '!var!', 'x\ny', 'x\ry', '\0']) assert.throws(() => quoteCmdArg(arg));
  const spec = spawnSpec('C:\\Program Files\\codex.cmd', ['exec', 'a&b'], { platform: 'win32', env: { ComSpec: 'C:\\Windows\\System32\\cmd.exe' } });
  assert.equal(spec.options.windowsVerbatimArguments, true); assert.deepEqual(spec.args.slice(0, 4), ['/d', '/s', '/v:off', '/c']);
  assert.deepEqual(spawnSpec('codex.exe', ['x y'], { platform: 'win32' }).args, ['x y']);
});
test('PATH Windows idempotent, hapus hanya entri cdx; tidak menginterpolasi input', () => {
  const bin = 'C:\\Users\\Someone\\.cdx\\bin';
  const before = 'C:\\Other;C:\\USERS\\Someone\\.cdx\\bin\\;C:\\Tools';
  const once = editWindowsPath(before, bin); assert.equal(editWindowsPath(once, bin), once);
  assert.equal(editWindowsPath(once, bin, true), 'C:\\Other;C:\\Tools');
  assert.ok(pathContains(before, bin, 'win32'));
  let call;
  windowsUserPath(bin, false, { execute: (...args) => { call = args; return { status: 0 }; } });
  assert.equal(call[2].env.CDX_PATH_ENTRY, bin); assert.ok(!call[1].join(' ').includes(bin));
  const script = Buffer.from(call[1].at(-1), 'base64').toString('utf16le'); assert.match(script, /'User'/); assert.match(script, /CDX_PATH_ENTRY/);
});
test('PATH bash/zsh/fish marker idempotent dan pelepasan mempertahankan profile', async t => {
  const f = await fixture(t, { initialized: false });
  for (const shell of ['bash', 'zsh', 'fish']) {
    const before = '# konfigurasi pengguna\n'; const bin = path.join(f.p.root, "bin with ' quote");
    const once = editProfile(before, bin, shell); assert.equal(editProfile(once, bin, shell), once);
    assert.equal(editProfile(once, bin, shell, true), before);
    const env = { XDG_CONFIG_HOME: path.join(f.home, '.config'), ZDOTDIR: f.home };
    const file = profilePath(f.home, shell, env, 'linux');
    await fs.mkdir(path.dirname(file), { recursive: true }); await fs.writeFile(file, before);
    await managePath(f.p, { platform: 'linux', shell, env });
    const result = await fs.readFile(file, 'utf8');
    await managePath(f.p, { platform: 'linux', shell, env }); assert.equal(await fs.readFile(file, 'utf8'), result);
    await managePath(f.p, { platform: 'linux', shell, env, remove: true }); assert.equal(await fs.readFile(file, 'utf8'), before);
    const marker = result.split('\n').find(l => l.includes('>>> cdx'));
    assert.throws(() => editProfile(marker, f.p.bin, shell));
  }
});
test('profile bash benar-benar bisa dibaca dua kali tanpa duplikasi PATH', { skip: process.platform === 'win32' }, async t => {
  const f = await fixture(t, { initialized: false });
  const bin = path.join(f.dir, "bin with ' quote");
  const profile = path.join(f.dir, 'profile');
  await fs.writeFile(profile, editProfile('# fixture\n', bin, 'bash'));
  const result = runSync('/bin/bash', ['--noprofile', '--norc', '-c', 'source "$1"; source "$1"; printf "%s" "$PATH"', 'fixture', profile], { env: { PATH: '/usr/bin:/bin' } });
  assert.equal(result.status, 0); assert.equal(result.stdout, bin + ':/usr/bin:/bin');
});
test('launcher Windows clone/copied .cmd dan .ps1', { skip: process.platform !== 'win32' }, async t => {
  const f = await fixture(t); const capture = path.join(f.dir, 'launcher.json');
  for (const base of [repo, f.p.bin]) for (const ext of ['cmd', 'ps1']) {
    const launcher = path.join(base, 'cdx.' + ext);
    const cmd = ext === 'cmd'
      ? spawnSpec(launcher, ['exec', 'two words', 'a"b'])
      : { file: 'powershell.exe', args: ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', launcher, 'exec', 'two words'], options: {} };
    const result = await new Promise(resolve => {
      const c = spawn(cmd.file, cmd.args, { ...cmd.options, env: { ...f.env, CDX_CAPTURE: capture, CDX_FAKE_EXIT: '23' }, stdio: 'ignore' });
      c.on('close', code => resolve(code));
    });
    assert.equal(result, 23);
    assert.deepEqual(JSON.parse(await fs.readFile(capture)).args, ext === 'cmd' ? ['exec', 'two words', 'a"b'] : ['exec', 'two words']);
  }
});
