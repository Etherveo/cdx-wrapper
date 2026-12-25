import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from '../src/cli.mjs';
import { renderModel } from '../src/model.mjs';
import { fixture, cli } from './support/helpers.mjs';

test('--model persisten: alias, =form, tanpa argumen tidak membuka Codex', async t => {
  const f = await fixture(t); const capture = path.join(f.dir, 'capture.json');
  const env = { ...f.env, CDX_CAPTURE: capture };
  assert.equal(parseArgs(['--model=astra']).model, 'astra');
  assert.equal(parseArgs(['--effort', 'high', '--model', 'sol', '--account=beta', 'exec', 'x']).model, 'sol');
  let r = await cli(['--model', 'astra'], env); assert.equal(r.code, 0, r.stderr);
  assert.match(r.stdout, /gpt-6\.3-astra/);
  await assert.rejects(fs.access(capture));
  let config = await fs.readFile(f.p.config, 'utf8');
  assert.match(config, /^model = "gpt-6\.3-astra"$/m); assert.match(config, /^review_model = "gpt-6\.3-astra"$/m);
  r = await cli(['--model=sol'], env); assert.equal(r.code, 0, r.stderr);
  config = await fs.readFile(f.p.config, 'utf8');
  assert.match(config, /^model = "gpt-6\.2-sol"$/m); assert.match(config, /^review_model = "gpt-6\.2-sol"$/m);
  assert.equal(parseArgs(['--model=sol61']).model, 'sol61');
  r = await cli(['--model=sol61'], env); assert.equal(r.code, 0, r.stderr);
  assert.match(r.stdout, /gpt-6\.1-sol/);
  await assert.rejects(fs.access(capture));
  config = await fs.readFile(f.p.config, 'utf8');
  assert.match(config, /^model = "gpt-6\.1-sol"$/m); assert.match(config, /^review_model = "gpt-6\.1-sol"$/m);
});
test('--model dengan exec/history lanjut, gabung account dan effort', async t => {
  const f = await fixture(t); const capture = path.join(f.dir, 'capture.json');
  const env = { ...f.env, CDX_CAPTURE: capture };
  let r = await cli(['--account=beta', '--model', 'astra', '--effort=high', 'exec', 'cek'], env);
  assert.equal(r.code, 0, r.stderr);
  assert.deepEqual(JSON.parse(await fs.readFile(capture)).args, ['-c', 'model_reasoning_effort="high"', 'exec', 'cek']);
  assert.match(await fs.readFile(f.p.config, 'utf8'), /^model = "gpt-6\.3-astra"$/m);
  r = await cli(['--model=sol', 'history', '--last'], env); assert.equal(r.code, 0, r.stderr);
  assert.deepEqual(JSON.parse(await fs.readFile(capture)).args, ['--no-daemon', 'resume', '--last']);
  assert.match(await fs.readFile(f.p.config, 'utf8'), /^review_model = "gpt-6\.2-sol"$/m);
});
test('command pengelolaan, nilai invalid, dan akun hilang tidak mengubah config', async t => {
  const f = await fixture(t); const before = await fs.readFile(f.p.config, 'utf8');
  for (const args of [['--model', 'astra', 'doctor'], ['--model=astra', 'help'], ['--model', 'astra', 'setup'],
    ['--model', 'astra', 'version'], ['--model', 'gpt-6.3-astra'], ['--model', 'gpt-6.1-sol'], ['--model', 'sol62'], ['--model', 'astra', '--account=hilang', 'exec', 'x'],
    ['--account=hilang', '--model', 'astra', 'exec', 'x']]) {
    assert.equal((await cli(args, f.env)).code, 1, args.join(' '));
    assert.equal(await fs.readFile(f.p.config, 'utf8'), before);
  }
});
test('TOML: kunci hilang, komentar, tabel lain, CRLF, duplikat dan rusak', () => {
  const input = '# tetap\r\nmodel = "lama" # catatan\r\n[profiles.x]\r\nmodel = "jangan-sentuh"\r\nreview_model = "jangan-sentuh"\r\n';
  assert.equal(renderModel(input, 'gpt-6.2-sol'),
    '# tetap\r\nmodel = "gpt-6.2-sol" # catatan\r\nreview_model = "gpt-6.2-sol"\r\n[profiles.x]\r\nmodel = "jangan-sentuh"\r\nreview_model = "jangan-sentuh"\r\n');
  assert.equal(renderModel('web_search = "live"', 'gpt-6.3-astra'),
    'web_search = "live"\nmodel = "gpt-6.3-astra"\nreview_model = "gpt-6.3-astra"\n');
  assert.throws(() => renderModel('model = "a"\nmodel = "b"\n', 'x'));
  assert.throws(() => renderModel('model = 123\n', 'x'));
  assert.throws(() => renderModel('x = """belum tutup\n', 'x'));
});
test('config hilang dan duplikat gagal tanpa menulis', async t => {
  const empty = await fixture(t, { initialized: false });
  const r = await cli(['--model', 'sol'], empty.env); assert.equal(r.code, 1); assert.match(r.stderr, /cdx setup/);
  const f = await fixture(t); const broken = 'model = "a"\nmodel = "b"\n';
  await fs.writeFile(f.p.config, broken);
  assert.equal((await cli(['--model', 'sol'], f.env)).code, 1);
  assert.equal(await fs.readFile(f.p.config, 'utf8'), broken);
});
