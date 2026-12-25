import fs from 'node:fs/promises';
import { assertNoSymlink, atomicWrite, exists } from './files.mjs';
import { findBinary, runChild } from './platform.mjs';
import { keyPrefix, splitLines, topLevelLines } from './toml.mjs';

const featureTable = /^\s*\[\s*(?:features|"features"|'features')\s*\]\s*(?:#.*)?$/;
const featureKey = new RegExp('^' + keyPrefix('features') + '\\s*\\.');
const daemonKey = new RegExp('^(' + keyPrefix('daemon_auto_start') + '\\s*=\\s*)(.*)$');
const setting = 'daemon_auto_start = false';

export function renderDaemonConfig(content) {
  const lines = splitLines(content);
  const ending = lines.find(line => line.ending)?.ending || '\n';
  let rootEnd = lines.length, inFeatures = false, header = -1, dotted = false, found = false;
  for (const [i, body] of topLevelLines(lines)) {
    if (/^\s*\[/.test(body)) {
      if (rootEnd === lines.length) rootEnd = i;
      inFeatures = featureTable.test(body);
      if (inFeatures) {
        if (header !== -1 || dotted) throw new Error('Tabel [features] duplikat. Periksa config.toml.');
        header = i;
      }
      continue;
    }
    let prefix = '';
    if (i < rootEnd) {
      if (/^\s*(?:features|"features"|'features')\s*=/.test(body)) {
        throw new Error('Gunakan tabel [features] di config.toml agar pengaturan daemon dapat diperbarui dengan aman.');
      }
      const match = featureKey.exec(body);
      if (!match) continue;
      prefix = match[0];
      dotted = true;
    } else if (!inFeatures) continue;
    const key = daemonKey.exec(body.slice(prefix.length));
    if (!key) continue;
    const value = /^(true|false)(\s*(?:#.*)?)$/.exec(key[2]);
    if (found || !value) throw new Error('daemon_auto_start duplikat atau tidak valid. Periksa config.toml.');
    lines[i].body = prefix + key[1] + 'false' + value[2];
    found = true;
  }
  if (!found) {
    if (header === -1 && !dotted) {
      const newline = lines.length && !lines.at(-1).ending ? ending : '';
      return content + newline + '[features]' + ending + setting + ending;
    }
    // Kunci bertitik harus tetap di root, setelah nilai multibaris terakhir.
    const index = dotted ? rootEnd : header + 1;
    if (!lines[index - 1].ending) lines[index - 1].ending = ending;
    lines.splice(index, 0, { body: (dotted ? 'features.' : '') + setting, ending });
  }
  return lines.map(line => line.body + line.ending).join('');
}

async function patchConfig(p) {
  await assertNoSymlink(p.config);
  const stat = await fs.lstat(p.config);
  if (!stat.isFile()) throw new Error('Config bukan file biasa. Tidak ada perubahan.');
  const original = await fs.readFile(p.config);
  const content = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(original);
  const updated = renderDaemonConfig(content);
  if (updated === content) return;
  const backup = p.config + '.backup-' + Date.now();
  await atomicWrite(backup, original, { overwrite: false });
  await atomicWrite(p.config, updated, { mode: stat.mode & 0o777 });
  return backup;
}

// Setup dan update menyimpan penanda ini bersama state instalasi masing-masing.
export async function migrateDaemon(p, state, { ui, env = process.env, fresh = false, codex } = {}) {
  if (fresh) { state.daemonMigrationDone = true; return; }
  if (await exists(p.config)) {
    const backup = await patchConfig(p);
    if (backup) ui?.say('daemon_auto_start dinonaktifkan. Cadangan config disimpan di ' + backup);
  }
  if (state.daemonMigrationDone || !ui) return;
  if (codex === undefined) codex = findBinary('codex', { env });
  if (!codex) {
    ui.say('Untuk meninjau penghentian daemon lama, jalankan cdx setup setelah Codex tersedia.');
    return;
  }
  const stop = await ui.confirm('Hentikan daemon app-server lama di runtime cdx ini? Turn aktif di terminal lain yang memakai daemon ini akan putus.');
  if (stop) {
    const childEnv = { ...env, CODEX_HOME: p.home };
    delete childEnv.XINGCHI_API_KEY;
    const result = await runChild(codex, ['app-server', 'daemon', 'stop'], { env: childEnv });
    if (result.code !== 0) ui.say('Penghentian daemon gagal. Setelah semua turn selesai, coba cdx app-server daemon stop.');
  }
  state.daemonMigrationDone = true;
  ui.say('Sesi interaktif baru memakai --no-daemon meskipun daemon lama masih berjalan.');
}
