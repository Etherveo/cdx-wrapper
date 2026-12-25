import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fixture, scriptedUI, repo, snapshot, cli } from './support/helpers.mjs';
import { setup, migrateLegacy, detectLegacy, renderConfig } from '../src/setup.mjs';
import { renderDaemonConfig } from '../src/daemon.mjs';
import { currentAccount, listAccounts, saveAccount, loadKey, useAccount } from '../src/accounts.mjs';
import { readState, exists } from '../src/files.mjs';

test('wizard temp lengkap: model, effort, key tersembunyi injectable, PATH dan pemeriksaan', async t => {
  const f = await fixture(t, { initialized: false });
  const ui = scriptedUI({ answers: ['custom-model', 'high', 'sailox'], confirms: [true] });
  let checked = false;
  await setup(f.p, ui, { source: repo, env: f.env, platform: 'linux', discover: () => f.binary,
    inspect: async () => { checked = true; } });
  assert.ok(checked); assert.equal(await currentAccount(f.p), 'sailox');
  const template = await fs.readFile(path.join(repo, 'templates/config.toml'), 'utf8');
  assert.equal(await fs.readFile(f.p.config, 'utf8'), renderConfig(template, 'custom-model', 'high'));
  assert.ok((await readState(f.p)).path.file.startsWith(f.home));
  assert.ok(!ui.output.join('').includes('fixture-first-key'));
  const files = Object.keys(await snapshot(f.p.app));
  assert.ok(files.includes(path.join('src', 'cli.mjs'))); assert.ok(!files.some(s => s.includes('.task-local')));
});
test('install npm perlu konfirmasi; penolakan tidak menjalankan installer', async t => {
  const f = await fixture(t, { initialized: false }); let installed = false;
  const ui = scriptedUI({ answers: ['gpt-6.2-sol', 'medium', 'first'], confirms: [false, false] });
  await setup(f.p, ui, { source: repo, env: f.env, platform: 'linux', discover: () => null, installCodex: async () => { installed = true; }, inspect: async () => {} });
  assert.equal(installed, false);
  const yes = scriptedUI({ confirms: [true, false, false] }); let args;
  await setup(f.p, yes, { source: repo, env: f.env, platform: 'linux', discover: name => name === 'npm' ? f.binary : null,
    installCodex: async (_file, a) => { args = a; return { code: 0 }; }, inspect: async () => {} });
  assert.deepEqual(args, ['install', '-g', '@openai/codex']);
});
test('setup menyisipkan satu nilai di [features], backup utuh, penolakan stop diingat', async t => {
  const f = await fixture(t);
  const original = '\uFEFF# milik pengguna\r\nmodel = "custom"\r\n[features] # tetap\r\ngoals = true\r\n[other]\r\ndaemon_auto_start = true';
  await fs.writeFile(f.p.config, original);
  const capture = path.join(f.dir, 'daemon.json');
  const env = { ...f.env, CDX_CAPTURE: capture };
  const options = { source: repo, platform: 'linux', env, inspect: async () => {} };
  const ui = scriptedUI({ confirms: [false, false] });
  await setup(f.p, ui, options);
  assert.ok(ui.questions.some(q => /daemon.*turn aktif di terminal lain.*putus/i.test(q)));
  const again = scriptedUI();
  await setup(f.p, again, options);
  assert.ok(!again.questions.some(q => /daemon/.test(q)));
  assert.equal(await exists(capture), false);
  assert.equal(await fs.readFile(f.p.config, 'utf8'), original.replace('goals', 'daemon_auto_start = false\r\ngoals'));
  const backups = (await fs.readdir(f.p.home)).filter(n => n.startsWith('config.toml.backup-'));
  assert.equal(backups.length, 1); assert.equal(await fs.readFile(path.join(f.p.home, backups[0]), 'utf8'), original);
  assert.equal((await cli([], env)).code, 0);
  assert.deepEqual(JSON.parse(await fs.readFile(capture)).args, ['--no-daemon']);
});
test('setup manual mencadangkan config tanpa prompt dan menunda tawaran stop', async t => {
  const f = await fixture(t);
  const original = '# config milik pengguna';
  await fs.writeFile(f.p.config, original);
  const options = { source: repo, platform: 'linux', env: f.env, inspect: async () => {} };
  const ui = scriptedUI();
  await setup(f.p, ui, { ...options, manual: true });
  assert.deepEqual(ui.questions, []);
  assert.equal(await fs.readFile(f.p.config, 'utf8'), original + '\n[features]\ndaemon_auto_start = false\n');
  await setup(f.p, ui, options);
  assert.ok(ui.questions.some(q => /daemon/.test(q)));
  assert.equal((await fs.readdir(f.p.home)).filter(n => n.startsWith('config.toml.backup-')).length, 1);
});
test('daemon TOML menghormati tabel, komentar, string multibaris dan kunci yang ada', () => {
  const example = 'notes = """\n[features]\ndaemon_auto_start = true\n"""\n[profiles.x.features]\ndaemon_auto_start = true\n';
  for (const [input, expected] of [
    [example, example + '[features]\ndaemon_auto_start = false\n'],
    ['[features]', '[features]\ndaemon_auto_start = false\n'],
    ['[ "features" ] # tes\n "daemon_auto_start" = true   # komentar', '[ "features" ] # tes\n "daemon_auto_start" = false   # komentar'],
    ['features.goals = true\n[other]\n', 'features.goals = true\nfeatures.daemon_auto_start = false\n[other]\n'],
    ['features.custom = [\n  "test",\n]', 'features.custom = [\n  "test",\n]\nfeatures.daemon_auto_start = false\n'],
    ['[features]\n# daemon_auto_start = true\n', '[features]\ndaemon_auto_start = false\n# daemon_auto_start = true\n']
  ]) {
    assert.equal(renderDaemonConfig(input), expected);
    assert.equal(renderDaemonConfig(expected), expected);
  }
  assert.throws(() => renderDaemonConfig('[features]\n[features]'));
  assert.throws(() => renderDaemonConfig('[features]\ndaemon_auto_start = false\ndaemon_auto_start = true'));
  assert.throws(() => renderDaemonConfig('description = """\n[features]'));
});
for (const platform of ['linux', 'darwin', 'win32']) {
  test(`setup ulang dari arsip baru mempertahankan akun/config/sesi/akun aktif (${platform})`, async t => {
    const f = await fixture(t, { initialized: false });
    const sources = [path.join(f.dir, 'archive first'), path.join(f.dir, 'archive new')];
    for (const source of sources) {
      await fs.mkdir(source);
      for (const name of ['cdx', 'cdx.cmd', 'cdx.ps1', 'src', 'templates', 'package.json']) {
        await fs.cp(path.join(repo, name), path.join(source, name), { recursive: true });
      }
      assert.equal(await exists(path.join(source, '.git')), false);
    }
    const options = { platform, env: f.env, discover: () => f.binary, inspect: async () => {} };
    await setup(f.p, scriptedUI({ answers: ['custom-model', 'high', 'first'], confirms: [false] }), { ...options, source: sources[0] });
    assert.equal((await readState(f.p)).sourceRoot, sources[0]);
    await saveAccount(f.p, 'second', 'fixture-second-key'); await useAccount(f.p, 'second');
    await fs.appendFile(f.p.config, '\n# config milik pengguna, tetap dipertahankan\n');
    await fs.mkdir(path.join(f.p.home, 'sessions', 'nested'), { recursive: true });
    await fs.writeFile(path.join(f.p.home, 'sessions', 'nested', 'session.jsonl'), 'fixture session\n');
    const before = { accounts: await snapshot(f.p.accounts), home: await snapshot(f.p.home), active: await fs.readFile(f.p.active, 'utf8') };
    await fs.writeFile(path.join(sources[1], 'src', 'archive-new.mjs'), 'export const archiveFixture = 2;\n');
    const ui = scriptedUI({ confirms: platform === 'win32' ? [true, false, false] : [false, false], secrets: [] });
    await setup(f.p, ui, { ...options, source: sources[1] });
    assert.ok(!ui.questions.some(q => /Config sudah ada. Ganti|daemon/.test(q)));
    assert.equal(ui.questions.some(q => q.includes('Adopsi')), platform === 'win32');
    assert.ok(!ui.questions.some(q => /API key|Model \[|Effort \[|Pilih nama akun global/.test(q)));
    assert.deepEqual(await snapshot(f.p.accounts), before.accounts);
    assert.deepEqual(await snapshot(f.p.home), before.home);
    assert.equal(await fs.readFile(f.p.active, 'utf8'), before.active);
    assert.equal(await currentAccount(f.p), 'second'); assert.deepEqual(await listAccounts(f.p), ['first', 'second']);
    assert.equal((await readState(f.p)).sourceRoot, sources[1]);
    assert.ok(await exists(path.join(f.p.app, 'src', 'archive-new.mjs')));
  });
}
test('migrasi Linux menyalin akun/config/sesi, tidak menghapus dan tidak menimpa', async t => {
  const f = await fixture(t, { initialized: false });
  const base = path.join(f.home, '.config', 'codex'), oldHome = path.join(f.home, '.codex');
  await fs.mkdir(path.join(base, 'accounts'), { recursive: true }); await fs.mkdir(path.join(oldHome, 'sessions'), { recursive: true });
  await fs.writeFile(path.join(base, 'accounts', 'old.env'), 'XINGCHI_API_KEY="fixture-old-key"\n');
  await fs.writeFile(path.join(base, 'active-account'), 'old\n');
  await fs.writeFile(path.join(oldHome, 'config.toml'), '# old config'); await fs.writeFile(path.join(oldHome, 'sessions', 'one.jsonl'), 'fixture session');
  const before = await snapshot(f.home); const legacy = await detectLegacy(f.p, 'linux');
  await migrateLegacy(f.p, legacy, { accounts: true, config: true, sessions: true });
  assert.deepEqual(await snapshot(f.home), before); assert.equal(await currentAccount(f.p), 'old');
  assert.equal(await loadKey(f.p, 'old'), 'fixture-old-key');
  assert.equal(await fs.readFile(f.p.config, 'utf8'), '# old config');
  await saveAccount(f.p, 'old', 'fixture-new-key', { overwrite: true }); await fs.writeFile(f.p.config, '# new config');
  const skipped = await migrateLegacy(f.p, legacy, { accounts: true, config: true, sessions: true });
  assert.ok(skipped.length >= 3); assert.equal(await loadKey(f.p, 'old'), 'fixture-new-key'); assert.equal(await fs.readFile(f.p.config, 'utf8'), '# new config');
});
test('adopsi Windows di tempat dengan persetujuan mempertahankan akun/config/sesi', async t => {
  const f = await fixture(t); await fs.writeFile(path.join(f.p.home, 'session-fixture'), 'fixture-session');
  const before = { accounts: await snapshot(f.p.accounts), home: await snapshot(f.p.home) };
  const ui = scriptedUI({ confirms: [true, false, false] });
  await setup(f.p, ui, { source: repo, platform: 'win32', env: f.env, discover: () => f.binary, inspect: async () => {} });
  assert.deepEqual(await snapshot(f.p.accounts), before.accounts); assert.deepEqual(await snapshot(f.p.home), before.home);
  assert.deepEqual(await listAccounts(f.p), ['alpha', 'beta']); assert.ok(ui.questions.some(q => q.includes('Adopsi')));
});
test('template khusus Xingchi, defaults, tanpa key; validasi TOML injection', async () => {
  const template = await fs.readFile(path.join(repo, 'templates/config.toml'), 'utf8');
  assert.match(template, /^model = "gpt-6\.2-sol"$/m); assert.match(template, /^review_model = "gpt-6\.2-sol"$/m);
  assert.match(template, /^model_reasoning_effort = "medium"$/m);
  assert.equal(renderConfig(template), template);
  assert.doesNotMatch(template, /XINGCHI_API_KEY\s*=/); assert.match(template, /env_key = "XINGCHI_API_KEY"/);
  assert.throws(() => renderConfig(template, 'bad"\ninjection', 'medium')); assert.throws(() => renderConfig(template, 'model', 'invalid'));
});
test('template dan substitusi setup mempertahankan field acuan Xingchi di bagian TOML yang tepat', async () => {
  const template = await fs.readFile(path.join(repo, 'templates/config.toml'), 'utf8');
  const expected = {
    '': ['model_provider = "OpenAI"', 'model_context_window = 272000', 'model_auto_compact_token_limit = 240000', 'web_search = "live"'],
    sandbox_workspace_write: ['network_access = true'],
    features: ['daemon_auto_start = false', 'api_key_model_discovery = true', 'image_generation = true', 'goals = true'],
    'model_providers.OpenAI': ['name = "Xingchi"', 'base_url = "https://api.xingchiapi.com/v1"', 'wire_api = "responses"', 'requires_openai_auth = false', 'env_key = "XINGCHI_API_KEY"'],
    'model_providers.OpenAI.http_headers': ['"x-openai-actor-authorization" = "local-image-extension"']
  };
  for (const [model, effort] of [['gpt-6.2-sol', 'medium'], ['custom/model-v2', 'high'], ['gpt-6.3-astra', 'ultra']]) {
    const config = renderConfig(template, model, effort);
    const parts = config.split(/^\[([^\]\r\n]+)\]\r?$/m);
    const sections = new Map([['', parts[0]]]);
    for (let i = 1; i < parts.length; i += 2) sections.set(parts[i], parts[i + 1]);
    const fields = { ...expected, '': [...expected[''], `model = "${model}"`, `review_model = "${model}"`, `model_reasoning_effort = "${effort}"`] };
    for (const [section, lines] of Object.entries(fields)) {
      const actual = (sections.get(section) || '').split(/\r?\n/).map(line => line.trim());
      for (const line of lines) assert.ok(actual.includes(line), `${model}/${effort}: [${section}] harus memuat ${line}`);
    }
    assert.doesNotMatch(config, /^(?:api_key|XINGCHI_API_KEY|OPENAI_API_KEY)\s*=/m);
  }
});
