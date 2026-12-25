import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { getPaths } from '../../src/paths.mjs';
import { initialize } from '../../src/install.mjs';
import { saveAccount, useAccount } from '../../src/accounts.mjs';
export const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export async function fixture(t, { initialized = true } = {}) {
  // macOS menggunakan alias /var -> /private/var untuk temp; gunakan path kanonis.
  const dir = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), 'cdx test space ')));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const home = path.join(dir, 'user home'); await fs.mkdir(home);
  const p = getPaths({ home, env: { CDX_ROOT: path.join(dir, 'runtime space') } });
  const bin = path.join(dir, 'fake bin'); await fs.mkdir(bin);
  const script = path.join(bin, 'fake.mjs');
  await fs.writeFile(script, `import fs from 'node:fs';
import { createHash } from 'node:crypto';
const args = process.argv.slice(2);
if (args.includes('--version')) { console.log('codex-fixture 1.0'); process.exit(0); }
if (args[0] === '--help') { console.log('bantuan codex fixture'); process.exit(0); }
const data = { args, home: process.env.CODEX_HOME, digest: createHash('sha256').update(process.env.XINGCHI_API_KEY || '').digest('hex') };
if (process.env.CDX_CAPTURE) fs.writeFileSync(process.env.CDX_CAPTURE, JSON.stringify(data));
if (args.includes('signal-self')) { process.kill(process.pid, 'SIGTERM'); }
else if (args.includes('wait-signal')) {
  process.on('SIGTERM', () => { fs.writeFileSync(process.env.CDX_SIGNAL_FILE, 'received'); process.exit(0); });
  fs.writeFileSync(process.env.CDX_READY_FILE, 'ready'); setInterval(() => {}, 1000);
} else setTimeout(() => process.exit(Number(process.env.CDX_FAKE_EXIT || 0)), Number(process.env.CDX_FAKE_DELAY || 0));
`);
  const binary = path.join(bin, process.platform === 'win32' ? 'codex.cmd' : 'codex');
  const sh = value => "'" + value.replace(/'/g, "'\\''") + "'";
  await fs.writeFile(binary, process.platform === 'win32' ? `@echo off\r\n"${process.execPath}" "${script}" %*\r\n` : `#!/bin/sh\nexec ${sh(process.execPath)} ${sh(script)} "$@"\n`, { mode: 0o755 });
  const env = { ...process.env, HOME: home, USERPROFILE: home, CDX_ROOT: p.root, CDX_CODEX_BIN: binary, CDX_ACCOUNT: '', XINGCHI_API_KEY: '', SHELL: '/bin/bash', XDG_CONFIG_HOME: path.join(home, '.config'), ZDOTDIR: home };
  if (initialized) { await initialize(p, { source: repo }); await saveAccount(p, 'alpha', 'fixture-account-a'); await saveAccount(p, 'beta', 'fixture-account-b'); await useAccount(p, 'alpha'); }
  return { dir, p, home, bin, binary, env };
}
export function cli(args, env, { entry = path.join(repo, 'src', 'cli.mjs'), cwd } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [entry, ...args], { env, cwd, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '', stderr = '';
    child.stdout.on('data', d => stdout += d); child.stderr.on('data', d => stderr += d);
    child.on('error', reject); child.on('close', (code, signal) => resolve({ code, signal, stdout, stderr }));
  });
}
export function scriptedUI({ answers = [], confirms = [], secrets = ['fixture-first-key'] } = {}) {
  const output = [], questions = [];
  return { output, questions, say: s => output.push(s),
    async ask(s, fallback = '') { questions.push(s); return answers.length ? answers.shift() : fallback; },
    async confirm(s) { questions.push(s); return confirms.length ? confirms.shift() : false; },
    async secret(s) { questions.push(s); if (!secrets.length) throw new Error('Fixture kehabisan input key.'); return secrets.shift(); } };
}
export async function snapshot(root) {
  const entries = {};
  async function walk(dir) {
    for (const item of await fs.readdir(dir, { withFileTypes: true })) {
      const file = path.join(dir, item.name);
      if (item.isDirectory()) await walk(file);
      else entries[path.relative(root, file)] = (await fs.readFile(file)).toString('base64');
    }
  }
  await walk(root); return entries;
}
