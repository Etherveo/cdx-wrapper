import fs from 'node:fs/promises';
import path from 'node:path';
import { atomicWrite, exists, assertNoSymlink, privateDir } from './files.mjs';
import { runSync } from './platform.mjs';
import { findPinnedAccount, normalizePinPath } from './paths.mjs';

export function validName(name) {
  return typeof name === 'string' && /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(name)
    && !/[. ]$/.test(name) && !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name);
}
export function checkName(name) {
  if (!validName(name)) throw new Error('Nama akun harus 1–64 karakter tanpa spasi (A–Z, a–z, 0–9, titik, _ atau -). Awali dengan huruf/angka, hindari titik di akhir dan nama perangkat Windows. Contoh: kerja-2.');
  return name;
}
export function accountFile(p, name) { return path.join(p.accounts, checkName(name) + '.env'); }
export async function listAccounts(p) {
  try { return (await fs.readdir(p.accounts)).filter(f => f.endsWith('.env') && validName(f.slice(0, -4))).map(f => f.slice(0, -4)).sort(); }
  catch (e) { if (e.code === 'ENOENT') return []; throw e; }
}
export async function currentAccount(p) {
  try { return checkName((await fs.readFile(p.active, 'utf8')).replace(/^\uFEFF/, '').trim()); }
  catch (e) { if (e.code === 'ENOENT') return null; throw e; }
}
export async function readPathAccounts(p) {
  const pins = new Map();
  try {
    await assertNoSymlink(p.pathAccounts);
    if (!await exists(p.pathAccounts)) return pins;
    if (!(await fs.lstat(p.pathAccounts)).isFile()) throw new Error();
    const content = new TextDecoder('utf-8', { fatal: true }).decode(await fs.readFile(p.pathAccounts));
    const data = JSON.parse(content);
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error();
    for (const [folder, name] of Object.entries(data)) {
      const key = normalizePinPath(folder);
      if (pins.has(key) || !validName(name)) throw new Error();
      pins.set(key, name);
    }
    return pins;
  } catch {
    throw new Error('path-accounts.json rusak atau tidak dapat dibaca. Periksa izin dan isi JSON (path absolut ke nama akun).');
  }
}
export async function setPathAccount(p, name, cwd = process.cwd()) {
  const folder = normalizePinPath(cwd);
  const pins = await readPathAccounts(p);
  if (name === null) {
    if (!pins.delete(folder)) return false;
  } else {
    await requireAccount(p, name);
    pins.set(folder, name);
  }
  await atomicWrite(p.pathAccounts, JSON.stringify(Object.fromEntries(pins), null, 2) + '\n');
  return true;
}
export async function selectedAccount(p, override, cwd = process.cwd()) {
  return override || findPinnedAccount(await readPathAccounts(p), cwd) || await currentAccount(p);
}
async function requireAccount(p, name) {
  checkName(name);
  // Cocokkan ejaan nama akun juga pada filesystem yang mengabaikan kapitalisasi.
  if (!(await listAccounts(p)).includes(name)) throw new Error('Akun belum terdaftar. Lihat cdx list atau jalankan cdx daftar.');
  return name;
}
export async function resolveAccount(p, override, cwd) {
  const name = await selectedAccount(p, override, cwd);
  if (!name) throw new Error('Belum ada akun aktif. Jalankan cdx setup atau cdx daftar.');
  return requireAccount(p, name);
}
export function parseKey(content) {
  const matches = content.replace(/^\uFEFF/, '').split(/\r?\n/).filter(line => line.startsWith('XINGCHI_API_KEY='));
  if (matches.length !== 1) throw new Error('File akun tidak valid. Masukkan ulang key melalui cdx daftar.');
  let key = matches[0].slice('XINGCHI_API_KEY='.length).trim();
  if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) key = key.slice(1, -1);
  if (!key || /[\s\0'"`]/.test(key)) throw new Error('Key harus satu baris tanpa spasi atau kutip. Masukkan ulang melalui cdx daftar.');
  return key;
}
export async function loadKey(p, name) {
  const file = accountFile(p, name);
  await assertNoSymlink(file);
  return parseKey(await fs.readFile(file, 'utf8'));
}
export function hardenWindows(file, platform = process.platform, { directory = false } = {}) {
  if (platform !== 'win32') return true;
  const who = runSync('whoami.exe', ['/user', '/fo', 'csv', '/nh']);
  const sid = who.stdout?.match(/S-1-[0-9-]+/)?.[0];
  if (!sid) return false;
  return runSync('icacls.exe', [file, '/inheritance:r', '/grant:r', `*${sid}:${directory ? '(OI)(CI)' : ''}(F)`]).status === 0;
}
export async function saveAccount(p, name, key, { overwrite = false } = {}) {
  const file = accountFile(p, name);
  // Validasi tidak pernah memasukkan key dalam pesan kesalahan.
  if (typeof key !== 'string' || !key || /[\s\0'"`]/.test(key)) throw new Error('Key harus satu baris tanpa spasi atau kutip.');
  parseKey('XINGCHI_API_KEY=' + key);
  const names = await listAccounts(p);
  if (names.some(n => n.toLowerCase() === name.toLowerCase() && n !== name)) throw new Error('Nama akun berbeda huruf besar/kecil sudah ada. Gunakan nama yang sama persis.');
  await privateDir(p.accounts);
  const dirAcl = hardenWindows(p.accounts, process.platform, { directory: true });
  await atomicWrite(file, `XINGCHI_API_KEY=${key}\n`, { overwrite });
  return { acl: hardenWindows(file) && dirAcl };
}
export async function useAccount(p, name, say) {
  await requireAccount(p, name);
  const pins = await readPathAccounts(p);
  await atomicWrite(p.active, name + '\n');
  const different = [...pins.values()].filter(account => account !== name).length;
  if (different) say?.(different + ' pin path tetap memakai akun yang berbeda dari global.');
}
export async function removeAccount(p, name, { confirmed = false, replacement, say } = {}) {
  if (!confirmed) throw new Error('Penghapusan akun memerlukan konfirmasi.');
  const file = accountFile(p, name);
  await assertNoSymlink(file);
  await requireAccount(p, name);
  if (await currentAccount(p) === name) {
    if (!replacement || replacement === name) throw new Error('Pilih akun pengganti atau batalkan penghapusan akun global.');
    await useAccount(p, replacement, say);
  }
  await fs.unlink(file);
}
export async function login(p, name, ui) {
  name = checkName(name ?? await ui.ask('Nama akun (contoh: sailox): '));
  const overwrite = await exists(accountFile(p, name));
  if (overwrite && !await ui.confirm('Akun sudah ada. Ganti key akun ini?')) return false;
  const key = await ui.secret('API key Xingchi (input tersembunyi): ');
  const result = await saveAccount(p, name, key, { overwrite });
  if (!result.acl) ui.say('ACL belum dapat diperketat. Batasi akses folder accounts melalui Properties > Security.');
  if (!await currentAccount(p) || await ui.confirm('Jadikan akun ini akun global?')) await useAccount(p, name, ui.say);
  ui.say('Akun tersimpan.');
  return true;
}
