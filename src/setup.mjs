import fs from 'node:fs/promises';
import path from 'node:path';
import { exists, copyMissing, atomicWrite, writeState, assertNoSymlink } from './files.mjs';
import { initialize, SOURCE_ROOT } from './install.mjs';
import { findBinary, detectShell, runChild } from './platform.mjs';
import { listAccounts, currentAccount, login, useAccount, checkName, loadKey, saveAccount, hardenWindows } from './accounts.mjs';
import { managePath } from './path-env.mjs';
import { doctor } from './doctor.mjs';

export const EFFORTS = ['minimal', 'low', 'medium', 'high', 'xhigh', 'max'];
export function checkEffort(value) { if (!EFFORTS.includes(value)) throw new Error('Effort harus minimal, low, medium, high, xhigh, atau max.'); return value; }
export function renderConfig(template, model = 'gpt-6.2-sol', effort = 'medium') {
  checkEffort(effort);
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,127}$/.test(model)) throw new Error('Nama model tidak valid. Gunakan huruf, angka, titik, garis, atau slash.');
  return template.replace(/^model = .*$/m, `model = "${model}"`).replace(/^review_model = .*$/m, `review_model = "${model}"`).replace(/^model_reasoning_effort = .*$/m, `model_reasoning_effort = "${effort}"`);
}
export async function detectLegacy(p, platform = process.platform) {
  const base = path.join(p.userHome, '.config', 'codex');
  return { adoption: platform === 'win32' && (await exists(p.accounts) || await exists(p.home)),
    accounts: platform === 'linux' && await exists(path.join(base, 'accounts')) ? path.join(base, 'accounts') : null,
    active: path.join(base, 'active-account'),
    config: platform === 'linux' && await exists(path.join(p.userHome, '.codex', 'config.toml')) ? path.join(p.userHome, '.codex', 'config.toml') : null,
    sessions: path.join(p.userHome, '.codex', 'sessions') };
}
export async function migrateLegacy(p, legacy, { accounts = false, config = false, sessions = false } = {}) {
  const skipped = [];
  if (accounts && legacy.accounts) {
    const old = { accounts: legacy.accounts };
    for (const name of await listAccounts(old)) {
      if (await exists(path.join(p.accounts, name + '.env'))) { skipped.push('akun ' + name); continue; }
      const result = await saveAccount(p, name, await loadKey(old, name));
      if (!result.acl) skipped.push('ACL akun perlu diperiksa');
    }
    if (await exists(legacy.active)) {
      await assertNoSymlink(legacy.active);
      if (await exists(p.active)) skipped.push('active-account');
      else {
        const name = checkName((await fs.readFile(legacy.active, 'utf8')).replace(/^\uFEFF/, '').trim());
        if (await exists(path.join(p.accounts, name + '.env'))) await useAccount(p, name);
      }
    }
  }
  if (config && legacy.config) skipped.push(...await copyMissing(legacy.config, p.config));
  if (sessions && await exists(legacy.sessions)) skipped.push(...await copyMissing(legacy.sessions, path.join(p.home, 'sessions')));
  return skipped;
}
export async function setup(p, ui, { source = SOURCE_ROOT, platform = process.platform, env = process.env, manual = false,
  discover = findBinary, installCodex = runChild, pathManager = managePath, inspect = doctor } = {}) {
  const shell = detectShell(env, platform);
  ui.say(`cdx: ${platform}/${process.arch}, Node ${process.version}, shell ${shell}. Runtime: ${p.root}`);
  if (manual) {
    await initialize(p, { source, platform });
    ui.say('App, launcher, dan template siap. Config yang sudah ada dipertahankan. Ikuti manual PATH lalu jalankan cdx login.');
    return;
  }
  let codex = discover('codex', { env, platform });
  if (!codex) {
    ui.say('Codex CLI belum ditemukan di PATH.');
    if (await ui.confirm('Pasang Codex melalui npm sekarang?')) {
      const npm = discover('npm', { env, platform });
      if (!npm) throw new Error('npm belum ditemukan. Pasang Node.js dengan npm, lalu ulangi setup.');
      const result = await installCodex(npm, ['install', '-g', '@openai/codex'], { env });
      if (result.code !== 0) throw new Error('Pemasangan Codex belum berhasil. Periksa npm lalu ulangi setup.');
      codex = discover('codex', { env, platform });
      if (!codex) ui.say('Codex belum terlihat di PATH terminal ini. Buka terminal baru setelah setup.');
    }
  }
  const legacy = await detectLegacy(p, platform);
  if (legacy.adoption) {
    ui.say('Instalasi .cdx lama ditemukan. Akun, config, dan sesi dapat diadopsi di tempat.');
    if (!await ui.confirm('Adopsi instalasi ini dan perbarui app/launcher?')) { ui.say('Setup dibatalkan.'); return; }
  }
  const choices = { accounts: false, config: false, sessions: false };
  if (legacy.accounts) choices.accounts = await ui.confirm('Salin akun dan pemilih aktif dari wrapper Linux lama?');
  if (legacy.config) choices.config = await ui.confirm('Salin config Codex lama bila tujuan masih kosong?');
  if ((legacy.accounts || legacy.config) && await exists(legacy.sessions)) choices.sessions = await ui.confirm('Salin juga sesi lama? Ukurannya dapat besar.');
  const state = await initialize(p, { source, platform, createConfig: false });
  const skipped = await migrateLegacy(p, legacy, choices);
  if (skipped.length) ui.say(`${skipped.length} tujuan yang sudah ada dipertahankan atau perlu pemeriksaan ACL. Tidak ada file lama dihapus.`);
  let replace = false;
  await assertNoSymlink(p.config);
  if (await exists(p.config)) replace = await ui.confirm('Config sudah ada. Ganti dengan template Xingchi baru? Salinan cadangan akan dibuat.');
  if (!await exists(p.config) || replace) {
    const model = await ui.ask('Model [gpt-6.2-sol]: ', 'gpt-6.2-sol');
    const effort = checkEffort(await ui.ask('Effort [medium] (minimal/low/medium/high/xhigh/max): ', 'medium'));
    const content = renderConfig(await fs.readFile(path.join(source, 'templates', 'config.toml'), 'utf8'), model, effort);
    if (replace) await atomicWrite(p.config + '.backup-' + Date.now(), await fs.readFile(p.config), { overwrite: false });
    await atomicWrite(p.config, content);
  }
  if (!(await listAccounts(p)).length) await login(p, null, ui);
  else if (!await currentAccount(p)) await useAccount(p, await ui.ask('Pilih nama akun aktif (lihat akun yang sudah diadopsi): '));
  // Adopsi Windows tidak mengubah isi akun; perketat izin sebagai best-effort.
  if (platform === 'win32' && legacy.adoption) for (const name of await listAccounts(p)) hardenWindows(path.join(p.accounts, name + '.env'));
  if (await ui.confirm('Tambahkan folder bin cdx ke PATH pengguna?')) {
    state.path = await pathManager(p, { platform, shell, env });
    await writeState(p, state);
  }
  await inspect(p, { env, platform, say: ui.say });
  ui.say('Setup selesai. Buka terminal baru, lalu jalankan cdx. Jika checklist belum lulus, ikuti petunjuk perbaikannya.');
}
