import fs from 'node:fs/promises';
import path from 'node:path';
import { readState, writeState, exists, assertNoSymlink } from './files.mjs';
import { installApp, appVersion } from './install.mjs';
import { runSync, findBinary, detectShell } from './platform.mjs';
import { managePath } from './path-env.mjs';
import { migrateDaemon } from './daemon.mjs';

export async function checkUpdate(p, { git = findBinary('git'), execute = runSync } = {}) {
  const state = await readState(p);
  const source = state?.sourceRoot;
  if (typeof source !== 'string' || !path.isAbsolute(source) || !await exists(source) || !(await fs.stat(source)).isDirectory()) {
    throw new Error('Folder sumber hilang/tidak tercatat atau bukan path absolut ke folder. Clone repo atau download ZIP release dari https://github.com/Etherveo/cdx-wrapper/releases, lalu jalankan setup dari folder itu.');
  }
  if (!await exists(path.join(source, '.git'))) {
    throw new Error('Instalasi ZIP/arsip tidak bisa update otomatis. Download release baru dari GitHub Releases: https://github.com/Etherveo/cdx-wrapper/releases, ekstrak, lalu jalankan setup lagi dari folder baru. Gunakan runtime yang sama agar akun, pin, dan sesi tetap tersedia. Di Windows setujui adopsi instalasi.');
  }
  if (!git) throw new Error('Git tidak ditemukan di PATH. Pasang Git untuk update.');
  const top = execute(git, ['-C', source, 'rev-parse', '--show-toplevel']);
  if (top.status !== 0 || path.resolve(top.stdout.trim()) !== path.resolve(source)) throw new Error('Sumber bukan root clone Git yang tercatat. Jalankan setup dari root clone.');
  const status = execute(git, ['-C', source, 'status', '--porcelain', '--untracked-files=normal']);
  if (status.status !== 0) throw new Error('Status clone tidak dapat diperiksa. Periksa Git secara manual.');
  if (status.stdout.trim()) throw new Error('Clone sumber kotor. Simpan perubahan lokal terlebih dahulu, lalu ulangi update.');
  return { state, source, git, execute };
}
export async function update(p, { confirmed = false, prepared, ui, env, ...options } = {}) {
  if (!confirmed) throw new Error('Update memerlukan konfirmasi.');
  // Periksa ulang setelah konfirmasi agar perubahan selama prompt tidak terlewat.
  const info = await checkUpdate(p, prepared ? { git: prepared.git, execute: prepared.execute } : options);
  const result = info.execute(info.git, ['-C', info.source, 'pull', '--ff-only']);
  if (result.status !== 0) throw new Error('Pull --ff-only gagal. Periksa remote/upstream clone secara manual. Data cdx tetap utuh.');
  await installApp(p, info.source, { launchers: false });
  await migrateDaemon(p, info.state, { ui, env });
  await writeState(p, { ...info.state, version: await appVersion(info.source) });
}
export async function uninstall(p, { confirmed = false, purge = false, purgeConfirmed = false,
  platform = process.platform, env = process.env, pathManager = managePath } = {}) {
  if (!confirmed) throw new Error('Uninstall memerlukan konfirmasi.');
  if (purge && !purgeConfirmed) throw new Error('Hapus data memerlukan konfirmasi terpisah.');
  await assertNoSymlink(p.root);
  const data = [p.home, p.accounts, p.active, p.pathAccounts, p.state];
  for (const file of [p.app, p.bin, ...(purge ? data : [])]) await assertNoSymlink(file);
  const state = await readState(p);
  if (state?.path?.kind === 'windows-user' || platform === 'win32') await pathManager(p, { platform, remove: true });
  else if (state?.path?.kind === 'profile') await pathManager(p, { platform, shell: state.path.shell, profile: state.path.file, remove: true });
  else {
    // Pemasangan manual: lepaskan hanya marker cdx pada shell terdeteksi.
    const shell = detectShell(env, platform);
    if (shell !== 'unknown') await pathManager(p, { platform, shell, env, remove: true });
  }
  try {
    await fs.rm(p.bin, { recursive: true, force: true });
    await fs.rm(p.app, { recursive: true, force: true });
  } catch {
    throw new Error('App/bin sedang dikunci sistem. Tutup proses cdx lain lalu hapus hanya folder app dan bin yang ditampilkan cdx config. Data tetap dipertahankan.');
  }
  if (purge) for (const file of data) await fs.rm(file, { recursive: true, force: true });
}
