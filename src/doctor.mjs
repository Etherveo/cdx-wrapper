import fs from 'node:fs/promises';
import path from 'node:path';
import { exists, readState } from './files.mjs';
import { findBinary, pathContains } from './platform.mjs';
import { currentAccount, listAccounts, readPathAccounts } from './accounts.mjs';
import { appVersion } from './install.mjs';
import { EFFORTS } from './model.mjs';

export async function doctor(p, { env = process.env, platform = process.platform, say = console.log } = {}) {
  const checks = [];
  const add = (label, ok, fix) => checks.push({ label, ok: !!ok, fix });
  add(`Platform ${platform}`, ['win32', 'linux', 'darwin'].includes(platform), 'Gunakan Windows, Linux, atau macOS.');
  add(`Node ${process.version}`, Number(process.versions.node.split('.')[0]) >= 20, 'Pasang Node.js >=20.');
  add('Binary Codex di PATH/override', !!findBinary('codex', { env, platform }), 'Pasang Codex: npm install -g @openai/codex; buka terminal baru.');
  add('PATH terminal memuat bin cdx', pathContains(env.PATH || env.Path, p.bin, platform), 'Jalankan cdx setup dan setujui PATH; buka terminal baru.');
  for (const key of ['app', 'bin', 'home', 'accounts']) add(`Folder ${key}`, await exists(p[key]), 'Jalankan cdx setup.');
  add('Config terpisah', await exists(p.config), 'Jalankan cdx setup untuk membuat config.');
  let active = null;
  try { active = await currentAccount(p); } catch { /* pesan umum tanpa isi file */ }
  const names = await listAccounts(p);
  add('Akun global terdaftar', active && names.includes(active), 'Jalankan cdx daftar lalu cdx use --global <nama>.');
  try {
    const pins = await readPathAccounts(p);
    add('Akun pin path terdaftar', [...pins.values()].every(name => names.includes(name)), 'Periksa path-accounts.json dan daftar akun di cdx list.');
  } catch (error) {
    add('Pin path', false, error.message);
  }
  let secure = true;
  for (const name of names) {
    const stat = await fs.lstat(path.join(p.accounts, name + '.env'));
    if (!stat.isFile() || stat.isSymbolicLink() || (platform !== 'win32' && (stat.mode & 0o077))) secure = false;
  }
  add(platform === 'win32' ? 'File akun biasa (ACL perlu verifikasi manual)' : 'Izin akun 0600 atau lebih ketat', secure, platform === 'win32' ? 'Periksa Properties > Security; batasi ke pengguna sendiri.' : 'Jalankan chmod 600 pada file akun di folder accounts.');
  let state;
  try { state = await readState(p); } catch { /* hasil pemeriksaan */ }
  add(`Versi app ${await appVersion()}`, state?.version === await appVersion(), 'Jalankan cdx setup untuk menyamakan app/state.');
  for (const c of checks) say(`${c.ok ? '[OK]' : '[PERIKSA]'} ${c.label}${c.ok ? '' : ' — ' + c.fix}`);
  say(`Effort yang diteruskan: ${EFFORTS.join('/')}. Dukungan bergantung pada versi Codex dan model Xingchi. Jika ditolak, coba --effort medium atau perbarui Codex. Wrapper tidak menurunkan effort secara otomatis.`);
  if (platform === 'win32') say('ACL Windows diterapkan best-effort saat pendaftaran. Doctor tidak membuktikan ACL efektif.');
  return { ok: checks.every(c => c.ok), checks };
}
