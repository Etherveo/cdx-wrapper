import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { parseArgs, main } from '../src/cli.mjs';
import { currentAccount, listAccounts, saveAccount } from '../src/accounts.mjs';
import { fixture, cli, repo, scriptedUI } from './support/helpers.mjs';
const digest = s => createHash('sha256').update(s).digest('hex');

test('parsing flags di depan: urutan, =, separator, validasi', () => {
  assert.deepEqual(parseArgs(['--effort=max', '--account', 'beta', 'exec', '--account=literal']), { account: 'beta', effort: 'max', model: null, escaped: false, args: ['exec', '--account=literal'] });
  assert.deepEqual(parseArgs(['--account=alpha', '--effort', 'low', '--', '--help']), { account: 'alpha', effort: 'low', model: null, escaped: true, args: ['--help'] });
  for (const args of [['--account'], ['--effort'], ['--effort='], ['--effort', 'invalid'], ['--account', '../x']]) assert.throws(() => parseArgs(args));
  assert.deepEqual(parseArgs(['exec', '--effort', 'literal']).args, ['exec', '--effort', 'literal']);
  assert.deepEqual(parseArgs(['--session=beta', 'exec', '--session=literal', '--model', 'literal']),
    { account: 'beta', effort: null, model: null, escaped: false, args: ['exec', '--session=literal', '--model', 'literal'] });
  assert.throws(() => parseArgs(['--session']));
});
test('parsing --effort ultra dan --effort=ultra hanya di depan argumen Codex', () => {
  assert.equal(parseArgs(['--effort', 'ultra']).effort, 'ultra');
  assert.equal(parseArgs(['--session=beta', '--effort=ultra', 'history']).effort, 'ultra');
  const literal = parseArgs(['exec', '--effort=ultra']);
  assert.equal(literal.effort, null);
  assert.deepEqual(literal.args, ['exec', '--effort=ultra']);
  assert.throws(() => parseArgs(['--effort', 'invalid']), /max, ultra/);
});
test('--effort ultra diteruskan utuh ke Codex tanpa mengubah config', async t => {
  const { p, dir, env } = await fixture(t);
  const before = await fs.readFile(p.config, 'utf8');
  const capture = path.join(dir, 'ultra.json');
  const override = ['-c', 'model_reasoning_effort="ultra"'];
  for (const [args, expected] of [
    [['--effort', 'ultra'], ['--no-daemon', ...override]],
    [['--session=beta', '--effort=ultra', 'history', '--last'], ['--no-daemon', ...override, 'resume', '--last']],
    [['--effort', 'ultra', 'exec', 'cek'], [...override, 'exec', 'cek']]
  ]) {
    const result = await cli(args, { ...env, CDX_CAPTURE: capture });
    assert.equal(result.code, 0, result.stderr);
    assert.deepEqual(JSON.parse(await fs.readFile(capture)).args, expected);
  }
  assert.equal(await fs.readFile(p.config, 'utf8'), before);
});
test('belum setup dan help polos; --version asli tanpa akun', async t => {
  const { env } = await fixture(t, { initialized: false });
  const result = await cli([], env); assert.equal(result.code, 1); assert.match(result.stdout, /cdx setup/);
  for (const arg of ['help', '--help']) { const help = await cli([arg], env); assert.equal(help.code, 0); assert.match(help.stdout, /history/); assert.match(help.stdout, /cdx -- --help/); }
  const version = await cli(['--version'], env); assert.equal(version.code, 0); assert.match(version.stdout, /codex-fixture/); assert.doesNotMatch(version.stdout, /Platform/);
  const native = await cli(['--', '--help'], env); assert.equal(native.code, 0); assert.match(native.stdout, /bantuan codex fixture/);
});
test('dua proses account bersamaan, env child saja, active tetap', async t => {
  const f = await fixture(t); const a = path.join(f.dir, 'a.json'), b = path.join(f.dir, 'b.json');
  const before = process.env.XINGCHI_API_KEY;
  const results = await Promise.all([
    cli(['--account', 'alpha', 'exec', 'prompt one'], { ...f.env, CDX_CAPTURE: a, CDX_FAKE_DELAY: '150' }),
    cli(['--effort=max', '--account=beta', 'exec', 'prompt two'], { ...f.env, CDX_CAPTURE: b, CDX_FAKE_DELAY: '150' })
  ]);
  assert.deepEqual(results.map(r => r.code), [0, 0]);
  const da = JSON.parse(await fs.readFile(a)), db = JSON.parse(await fs.readFile(b));
  assert.equal(da.digest, digest('fixture-account-a')); assert.equal(db.digest, digest('fixture-account-b'));
  assert.equal(da.home, f.p.home); assert.equal(db.home, f.p.home);
  assert.deepEqual(db.args, ['-c', 'model_reasoning_effort="max"', 'exec', 'prompt two']);
  assert.equal(await currentAccount(f.p), 'alpha'); assert.equal(process.env.XINGCHI_API_KEY, before);
  assert.ok(results.every(r => !r.stdout.includes('fixture-account') && !r.stderr.includes('fixture-account')));
});
test('--no-daemon hanya untuk polos/resume/history, separator dan exit code tetap berlaku', async t => {
  const f = await fixture(t); const capture = path.join(f.dir, 'capture.json'); const env = { ...f.env, CDX_CAPTURE: capture };
  for (const [args, expected] of [
    [[], ['--no-daemon']],
    [['history', '--all'], ['--no-daemon', 'resume', '--all']], [['resume', '--last'], ['--no-daemon', 'resume', '--last']],
    [['--effort=high', 'history'], ['--no-daemon', '-c', 'model_reasoning_effort="high"', 'resume']],
    [['app-server', 'daemon', 'version'], ['app-server', 'daemon', 'version']],
    [['features', 'list'], ['features', 'list']],
    [['--', 'history', '--effort=literal'], ['history', '--effort=literal']],
    [['exec', 'prompt with spaces', 'a"b', 'a&b', 'trailing\\'], ['exec', 'prompt with spaces', 'a"b', 'a&b', 'trailing\\']],
    [['exec', '', 'a^b', 'a|b', 'a>b', 'a(b)', '$HOME', '`tick`'], ['exec', '', 'a^b', 'a|b', 'a>b', 'a(b)', '$HOME', '`tick`']],
    [['--effort', 'minimal'], ['--no-daemon', '-c', 'model_reasoning_effort="minimal"']]
  ]) {
    const result = await cli(args, env); assert.equal(result.code, 0, result.stderr);
    assert.deepEqual(JSON.parse(await fs.readFile(capture)).args, expected);
  }
  assert.equal((await cli(['exec', 'failed'], { ...env, CDX_FAKE_EXIT: '37' })).code, 37);
});
test('current/list/use, CDX_ACCOUNT dan flag mengungguli env', async t => {
  const f = await fixture(t);
  assert.match((await cli(['list'], f.env)).stdout, /\* alpha/);
  assert.equal((await cli(['current'], { ...f.env, CDX_ACCOUNT: 'beta' })).stdout.trim(), 'beta');
  assert.equal((await cli(['--account=alpha', 'current'], { ...f.env, CDX_ACCOUNT: 'beta' })).stdout.trim(), 'alpha');
  assert.equal((await cli(['use', '--global', 'beta'], f.env)).code, 0); assert.equal(await currentAccount(f.p), 'beta');
  assert.equal((await cli(['login', 'x', 'forbidden-key-argument'], f.env)).code, 1);
  const noTTY = await cli(['login', 'x'], f.env); assert.equal(noTTY.code, 1); assert.match(noTTY.stderr, /terminal interaktif/);
});
test('prioritas sesi, pin folder terdekat, global, serta --unset tepat di folder asal', async t => {
  const f = await fixture(t);
  const project = path.join(f.dir, 'project'), sub = path.join(project, 'sub'), leaf = path.join(sub, 'src');
  const sibling = project + '-other';
  await fs.mkdir(leaf, { recursive: true }); await fs.mkdir(sibling);
  const capture = path.join(f.dir, 'capture.json');
  async function run(cwd, args, extra = {}) {
    const result = await cli(args, { ...f.env, CDX_CAPTURE: capture, ...extra }, { cwd });
    assert.equal(result.code, 0, result.stderr);
    return result.stdout.trim();
  }
  async function session(cwd, args, expected, extra) {
    await run(cwd, args, extra);
    const data = JSON.parse(await fs.readFile(capture));
    assert.equal(data.digest, digest(expected));
    assert.deepEqual(data.args, ['--no-daemon']);
  }
  await run(project, ['use', 'beta']);
  assert.equal(await currentAccount(f.p), 'alpha');
  assert.equal(await run(leaf, ['current']), 'beta');
  assert.match(await run(sub, ['list']), /\* beta/);
  assert.equal(await run(sibling, ['current']), 'alpha');
  assert.deepEqual(await fs.readdir(project), ['sub']);
  const stored = JSON.parse(await fs.readFile(path.join(f.p.root, 'path-accounts.json')));
  assert.deepEqual(stored, { [process.platform === 'win32' ? project.toLowerCase() : project]: 'beta' });
  await assert.rejects(fs.access(capture));
  await session(leaf, [], 'fixture-account-b');
  await session(leaf, ['--session', 'alpha'], 'fixture-account-a', { CDX_ACCOUNT: 'beta' });
  await session(leaf, ['--account=alpha'], 'fixture-account-a');
  await session(leaf, [], 'fixture-account-a', { CDX_ACCOUNT: 'alpha' });
  await session(leaf, [], 'fixture-account-b');
  await run(sub, ['use', 'alpha']);
  await run(leaf, ['use', '--unset']);
  await session(leaf, [], 'fixture-account-a');
  await run(sub, ['use', '--unset']);
  await session(leaf, [], 'fixture-account-b');
  await run(project, ['use', '--unset']);
  await session(leaf, [], 'fixture-account-a');
});
test('ganti global menyebut hanya jumlah pin berbeda dan tidak menimpa pin atau sesi', async t => {
  const f = await fixture(t);
  await saveAccount(f.p, 'gamma', 'fixture-third');
  const env = { ...f.env, CDX_CAPTURE: path.join(f.dir, 'capture.json') };
  for (const [cwd, name] of [[f.dir, 'alpha'], [f.home, 'gamma'], [f.bin, 'beta']]) {
    assert.equal((await cli(['use', name], env, { cwd })).code, 0);
  }
  const before = await fs.readFile(f.p.pathAccounts, 'utf8');
  const result = await cli(['use', '--global', 'beta'], env, { cwd: f.home });
  assert.equal(result.code, 0, result.stderr);
  assert.match(result.stdout, /2 pin path.*berbeda/);
  assert.equal(await fs.readFile(f.p.pathAccounts, 'utf8'), before);
  assert.equal(await currentAccount(f.p), 'beta');
  assert.equal((await cli(['current'], env, { cwd: f.home })).stdout.trim(), 'gamma');
  assert.equal((await cli(['--session=alpha', 'current'], env, { cwd: f.home })).stdout.trim(), 'alpha');
  await assert.rejects(fs.access(env.CDX_CAPTURE));
});
test('pin rusak atau tidak terbaca menggagalkan pemilihan dan perubahan tanpa fallback global', async t => {
  const f = await fixture(t);
  const env = { ...f.env, CDX_CAPTURE: path.join(f.dir, 'capture.json') };
  for (const body of ['{invalid', '[]', 'null', '{"relative":"beta"}', JSON.stringify({ [f.home]: 'bad name' })]) {
    await fs.writeFile(f.p.pathAccounts, body);
    const result = await cli([], env);
    assert.equal(result.code, 1); assert.match(result.stderr, /path-accounts\.json.*rusak/);
    assert.equal((await cli(['use', '--global', 'beta'], env)).code, 1);
    assert.equal(await currentAccount(f.p), 'alpha');
    assert.equal(await fs.readFile(f.p.pathAccounts, 'utf8'), body);
  }
  await fs.unlink(f.p.pathAccounts);
  await fs.mkdir(f.p.pathAccounts);
  const result = await cli([], env);
  assert.equal(result.code, 1); assert.match(result.stderr, /path-accounts\.json.*tidak dapat dibaca/);
  await assert.rejects(fs.access(env.CDX_CAPTURE));
});
test('pin akun yang dihapus tidak diam-diam beralih ke global dan dapat dilepas', async t => {
  const { p, env, home } = await fixture(t);
  const run = args => cli(args, env, { cwd: home });
  assert.equal((await run(['use', 'beta'])).code, 0);
  const ui = scriptedUI({ confirms: [true] });
  assert.equal(await main(['remove', 'beta'], { p, env, ui }), 0);
  assert.match(ui.output.join('\n'), /1 pin path/);
  const missing = await run(['current']);
  assert.equal(missing.code, 1);
  assert.match(missing.stderr, /belum terdaftar/);
  assert.equal((await run(['use', '--unset'])).code, 0);
  assert.equal((await run(['current'])).stdout.trim(), 'alpha');
});
test('daftar dan login menyimpan akun, slug salah ditolak sebelum prompt key', async t => {
  const { p, env } = await fixture(t);
  const ui = scriptedUI({ answers: ['second-2'], secrets: ['fixture-first', 'fixture-second'] });
  assert.equal(await main(['daftar', 'first-1'], { p, env, ui }), 0);
  assert.equal(await main(['login'], { p, env, ui }), 0);
  assert.deepEqual(await listAccounts(p), ['alpha', 'beta', 'first-1', 'second-2']);
  assert.match((await cli(['daftar', 'dua', 'kata'], env)).stderr, /tanpa spasi.*kerja-2/);
  for (const cmd of ['daftar', 'login', 'use', '--session']) {
    const result = await cli([cmd, 'dua kata'], env);
    assert.equal(result.code, 1);
    assert.match(result.stderr, /tanpa spasi.*Contoh: kerja-2/);
  }
  const help = (await cli(['help'], env)).stdout;
  assert.match(help, /daftar.*login/);
  assert.match(help, /--account.*usang.*--session/);
  assert.match(help, /--effort <level>.*max\/ultra/);
});
test('doctor/config/version tidak mengungkap key; doctor read-only', async t => {
  const f = await fixture(t); const ui = scriptedUI();
  const before = (await fs.stat(f.p.active)).mtimeMs;
  assert.equal(await main(['doctor'], { env: { ...f.env, PATH: f.p.bin + path.delimiter + process.env.PATH }, p: f.p, ui }), 0);
  assert.equal((await fs.stat(f.p.active)).mtimeMs, before);
  assert.match(ui.output.join('\n'), /\[OK\]/);
  assert.match(ui.output.join('\n'), /Effort yang diteruskan.*max\/ultra/);
  const version = await cli(['version'], f.env); assert.equal(version.code, 0); assert.match(version.stdout, /cdx 0.1.0/); assert.match(version.stdout, /codex-fixture/);
  const config = await cli(['config'], f.env); assert.equal(config.code, 0); assert.ok(config.stdout.includes(f.p.config));
  assert.ok(![version.stdout, config.stdout, ...ui.output].join('').includes('fixture-account-a'));
});
test('launcher POSIX clone dan hasil copy: spasi serta exit', { skip: process.platform === 'win32' }, async t => {
  const f = await fixture(t);
  const clone = path.join(f.dir, 'clone with spaces'); await fs.mkdir(clone);
  for (const name of ['src', 'templates', 'package.json', 'cdx']) await fs.cp(path.join(repo, name), path.join(clone, name), { recursive: true });
  const run = launcher => new Promise(resolve => {
    const c = spawn(launcher, ['exec', 'space argument'], { env: { ...f.env, CDX_FAKE_EXIT: '19' }, stdio: 'ignore' });
    c.on('close', code => resolve(code));
  });
  assert.equal(await run(path.join(repo, 'cdx')), 19);
  assert.equal(await run(path.join(clone, 'cdx')), 19);
  assert.equal(await run(path.join(f.p.bin, 'cdx')), 19);
});
test('child berhenti karena sinyal: wrapper meneruskan status sinyal', { skip: process.platform === 'win32' }, async t => {
  const f = await fixture(t); const r = await cli(['exec', 'signal-self'], f.env); assert.equal(r.signal, 'SIGTERM');
});
test('SIGTERM wrapper diteruskan ke child', { skip: process.platform === 'win32', timeout: 10000 }, async t => {
  const f = await fixture(t); const ready = path.join(f.dir, 'ready'), received = path.join(f.dir, 'received');
  const c = spawn(process.execPath, [path.join(repo, 'src/cli.mjs'), 'exec', 'wait-signal'], { env: { ...f.env, CDX_READY_FILE: ready, CDX_SIGNAL_FILE: received }, stdio: 'ignore' });
  t.after(() => c.kill('SIGKILL'));
  const ended = new Promise(resolve => c.on('close', (code, signal) => resolve({ code, signal })));
  for (let i = 0; i < 200; i++) { try { await fs.access(ready); break; } catch { await new Promise(resolve => setTimeout(resolve, 20)); } }
  await fs.access(ready); c.kill('SIGTERM'); assert.equal((await ended).code, 0);
  assert.equal(await fs.readFile(received, 'utf8'), 'received');
});
