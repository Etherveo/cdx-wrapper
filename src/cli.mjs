#!/usr/bin/env node
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { getPaths } from './paths.mjs';
import { exists, assertNoSymlink } from './files.mjs';
import { detectPlatform, findBinary, runChild } from './platform.mjs';
import { listAccounts, currentAccount, selectedAccount, resolveAccount, loadKey, login,
  useAccount, readPathAccounts, setPathAccount, removeAccount, checkName } from './accounts.mjs';
import { setup, checkEffort } from './setup.mjs';
import { doctor } from './doctor.mjs';
import { checkUpdate, update, uninstall } from './update.mjs';
import { appVersion } from './install.mjs';
import { createUI } from './prompt.mjs';
import { checkModel, setModel, EFFORTS } from './model.mjs';

export function parseArgs(argv) {
  const result = { account: null, effort: null, model: null, args: [], escaped: false };
  let i = 0;
  for (; i < argv.length;) {
    const arg = argv[i];
    if (arg === '--') { result.escaped = true; i++; break; }
    const match = /^(--session|--account|--effort|--model)(?:=(.*))?$/.exec(arg);
    if (!match) break;
    const value = match[2] !== undefined ? match[2] : argv[++i];
    if (!value || value.startsWith('--')) throw new Error(`${match[1]} memerlukan nilai.`);
    if (match[1] === '--session' || match[1] === '--account') result.account = checkName(value);
    else if (match[1] === '--effort') result.effort = checkEffort(value);
    else result.model = checkModel(value);
    i++;
  }
  result.args = argv.slice(i);
  return result;
}
const HELP = `cdx 0.1.0 — Codex CLI khusus Xingchi

Sesi Codex
  cdx                            Buka sesi baru
  cdx resume [opsi]              Lanjutkan sesi, misalnya cdx resume --last
  cdx history [opsi]             Alias resume, misalnya cdx history --all
  cdx --session <nama> [argumen Codex]  Pilih akun untuk satu proses
  cdx --account <nama>           Alias usang untuk --session
  cdx --effort <level>           ${EFFORTS.join('/')}
  cdx --model astra|sol|sol61    Simpan model dan review_model di config

Flag wrapper --session, --account, --effort, dan --model hanya dibaca di depan,
sebelum argumen Codex. Urutan bebas. Bentuk --flag=nilai juga diterima.
  cdx --session kerja --effort ultra history --last
  cdx --effort=high exec "cek bug ini"
-- mengakhiri pengenalan perintah dan flag cdx. Lihat bantuan via cdx -- --help
--effort hanya berlaku untuk satu proses. Tanpa argumen Codex, --model
hanya mengubah config. astra=gpt-6.3-astra, sol=gpt-6.2-sol, sol61=gpt-6.1-sol.

Akun
  cdx daftar [nama]              Input key tersembunyi (alias cdx login)
  cdx use <nama>                 Pin akun untuk folder ini dan subfoldernya
  cdx use --unset                Lepas pin di folder ini saja
  cdx use --global <nama>        Ganti global dan laporkan jumlah pin berbeda
  cdx current                    Tampilkan akun yang akan dipakai di sini
  cdx list                       Tampilkan semua nama akun, * menandai pilihan
  cdx remove <nama>              Hapus akun setelah konfirmasi

Prioritas akun mengikuti urutan session > pin path terpanjang > global.
--session mengalahkan CDX_ACCOUNT. Gunakan nama tanpa spasi seperti kerja-2.
cdx use selesai tanpa membuka sesi. Pin disimpan di ~/.cdx/path-accounts.json
atau di folder runtime yang dipilih lewat CDX_ROOT.
Pin folder terdekat menang dan tetap berlaku saat akun global berubah.
Kosongkan CDX_ACCOUNT saat mengelola akun atau instalasi.
Semua akun berbagi config dan riwayat.

Instalasi dan bantuan
  cdx setup | init               Pasang atau perbaiki cdx (opsi --manual)
  cdx doctor                     Periksa instalasi, akun global, dan pin
  cdx config [--open]            Lihat lokasi atau buka config dengan izin
  cdx update                     Konfirmasi pull --ff-only dari clone bersih
  cdx uninstall                  Lepas app/PATH. Hapus data perlu izin terpisah
  cdx version                    Versi wrapper, Codex, platform, dan runtime
  cdx --version                  Versi Codex saja
  cdx help | --help              Tampilkan bantuan ini

cdx, cdx resume, dan cdx history memakai --no-daemon. Flag ini tidak berlaku
otomatis untuk exec, app-server, features, atau perintah pengelolaan cdx.
Setup dan update mencadangkan config sebelum menetapkan
daemon_auto_start = false di [features]. Saat migrasi, cdx menawarkan
penghentian daemon lama satu kali.
Jika disetujui, turn aktif di terminal lain yang memakainya akan putus.
Jika ditolak, sesi baru tetap memakai --no-daemon.`;
function exact(args, min, max = min) {
  if (args.length < min || args.length > max) throw new Error('Jumlah argumen command tidak sesuai. Lihat cdx help.');
}
export async function main(argv = process.argv.slice(2), { env = process.env, p = getPaths({ env }), ui = createUI() } = {}) {
  detectPlatform();
  if (Number(process.versions.node.split('.')[0]) < 20) throw new Error('cdx memerlukan Node.js >=20.');
  const parsed = parseArgs(argv);
  const { args, effort } = parsed;
  const account = parsed.account || env.CDX_ACCOUNT || null;
  if (account) checkName(account);
  const command = parsed.escaped ? null : args[0];
  const wrapper = ['setup', 'init', 'daftar', 'login', 'use', 'list', 'current', 'doctor', 'config', 'update', 'remove', 'uninstall', 'version', 'help', '--help'].includes(command);
  if (wrapper && parsed.model) throw new Error('--model tidak dipakai dengan command pengelolaan cdx.');
  if (wrapper && effort) throw new Error('--effort digunakan sebelum argumen Codex, bukan command pengelolaan cdx.');
  if (account && ['setup', 'init', 'daftar', 'login', 'use', 'remove', 'uninstall', 'update'].includes(command)) throw new Error('--session/--account/CDX_ACCOUNT tidak dipakai dengan command pengelolaan akun/instalasi.');
  const codex = () => {
    const binary = findBinary('codex', { env, exclude: [path.join(p.bin, 'cdx'), path.join(p.bin, 'cdx.cmd')] });
    if (!binary) throw new Error('Codex belum ditemukan. Jalankan cdx setup atau periksa PATH dengan cdx doctor.');
    return binary;
  };
  switch (command) {
    case 'help': case '--help': exact(args, 1); ui.say(HELP); return 0;
    case 'setup': case 'init':
      exact(args, 1, 2);
      if (args[1] && args[1] !== '--manual') throw new Error('Pilihan setup yang tersedia: --manual.');
      await setup(p, ui, { env, manual: args[1] === '--manual' }); return 0;
    case 'daftar': case 'login':
      if (args.length > 2) throw new Error('Berikan satu nama akun tanpa spasi, misalnya cdx daftar kerja-2. Masukkan key hanya lewat prompt.');
      return await login(p, args[1], ui) ? 0 : 1;
    case 'use':
      if (args[1] === '--global') {
        exact(args, 3);
        await useAccount(p, args[2], ui.say);
        ui.say('Akun global: ' + args[2]);
      } else {
        exact(args, 2);
        if (args[1] === '--unset') {
          ui.say(await setPathAccount(p, null) ? 'Pin folder ini dilepas.' : 'Tidak ada pin di folder ini.');
        } else {
          await setPathAccount(p, args[1]);
          ui.say('Pin folder ini: ' + args[1]);
        }
      }
      return 0;
    case 'list': {
      exact(args, 1); const names = await listAccounts(p); const active = account ? await resolveAccount(p, account) : await selectedAccount(p);
      names.forEach(name => ui.say(`${name === active ? '*' : ' '} ${name}${name === active ? (account ? ' (jalan ini)' : ' (aktif)') : ''}`));
      if (!names.length) ui.say('Belum ada akun. Jalankan cdx setup atau cdx daftar.'); return 0;
    }
    case 'current': exact(args, 1); ui.say(await resolveAccount(p, account)); return 0;
    case 'doctor': exact(args, 1); return (await doctor(p, { env, say: ui.say })).ok ? 0 : 1;
    case 'config':
      exact(args, 1, 2); if (args[1] && args[1] !== '--open') throw new Error('Pilihan config: --open.');
      ui.say(`Runtime: ${p.root}\nConfig: ${p.config}\nAkun: ${p.accounts}\nCODEX_HOME: ${p.home}\nCodex: ${findBinary('codex', { env }) || 'belum ditemukan'}`);
      if (args[1] === '--open') {
        if (!await exists(p.config)) throw new Error('Config belum ada. Jalankan cdx setup.');
        await assertNoSymlink(p.config);
        if (!await ui.confirm('Buka config dengan aplikasi default sistem?')) return 1;
        // Tidak menjalankan isi EDITOR sebagai shell command.
        let result;
        if (process.platform === 'win32') {
          const script = 'Start-Process -FilePath $env:CDX_OPEN_FILE';
          result = await runChild('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')], { env: { ...env, CDX_OPEN_FILE: p.config } });
        } else result = await runChild(process.platform === 'darwin' ? '/usr/bin/open' : 'xdg-open', [p.config], { env });
        return result.code ?? 1;
      } return 0;
    case 'update': {
      exact(args, 1); const prepared = await checkUpdate(p);
      ui.say('Clone sumber: ' + prepared.source);
      if (!await ui.confirm('Tarik perubahan Git --ff-only dan perbarui app?')) return 1;
      await update(p, { confirmed: true, prepared, ui, env }); ui.say('App diperbarui. Akun, pin, dan sesi dipertahankan.'); return 0;
    }
    case 'remove': {
      exact(args, 2); const name = checkName(args[1]); await resolveAccount(p, name);
      const count = [...(await readPathAccounts(p)).values()].filter(account => account === name).length;
      if (count) ui.say(count + ' pin path merujuk akun ini. Setelah akun dihapus, ganti atau lepas pin tersebut sebelum membuka sesi di sana.');
      if (!await ui.confirm(`Hapus akun ${name} dari runtime ini?`)) return 1;
      let replacement;
      if (await currentAccount(p) === name) {
        const choices = (await listAccounts(p)).filter(n => n !== name);
        if (!choices.length) { ui.say('Akun global terakhir dipertahankan. Tambahkan akun pengganti dahulu, atau gunakan uninstall untuk menghapus seluruh data secara eksplisit.'); return 1; }
        ui.say('Pengganti tersedia: ' + choices.join(', ')); replacement = await ui.ask('Nama akun pengganti (kosong untuk batal): ');
        if (!replacement) return 1;
      }
      await removeAccount(p, name, { confirmed: true, replacement, say: ui.say }); ui.say('Akun dihapus.'); return 0;
    }
    case 'uninstall': {
      exact(args, 1); ui.say('Runtime yang akan dilepas: ' + p.root);
      if (!await ui.confirm('Hapus app/bin dan PATH cdx? Data disimpan secara default.')) return 1;
      const purge = await ui.confirm('Hapus JUGA seluruh akun, pin, config, dan sesi runtime ini?');
      if (purge && await ui.ask('Ketik HAPUS DATA untuk mengonfirmasi: ') !== 'HAPUS DATA') { ui.say('Uninstall dibatalkan.'); return 1; }
      await uninstall(p, { confirmed: true, purge, purgeConfirmed: purge, env });
      ui.say(purge ? 'cdx dan data runtime dihapus.' : 'App/bin/PATH dilepas. Akun, pin, config, sesi, dan state dipertahankan.'); return 0;
    }
    case 'version':
      exact(args, 1); ui.say(`cdx ${await appVersion()}\nPlatform: ${process.platform}/${process.arch}\nNode: ${process.version}\nRuntime: ${p.root}`);
      return (await runChild(codex(), ['--version'], { env: { ...env, CODEX_HOME: p.home } })).code ?? 1;
  }
  // --help/--version asli bisa dipakai sebelum setup.
  const informational = args.length === 1 && ['--help', '--version'].includes(args[0]);
  let selected;
  if (parsed.model) {
    if (account || (args.length && !informational)) selected = await resolveAccount(p, account);
    if (args.length) codex();
    ui.say('Model: ' + await setModel(p, parsed.model));
    if (!args.length) return 0;
  }
  if (!informational && !await exists(p.config)) { ui.say('cdx belum siap. Jalankan cdx setup terlebih dahulu.'); return 1; }
  const childEnv = { ...env, CODEX_HOME: p.home };
  delete childEnv.XINGCHI_API_KEY;
  if (!informational) childEnv.XINGCHI_API_KEY = await loadKey(p, selected ?? await resolveAccount(p, account));
  const forwarded = command === 'history' ? ['resume', ...args.slice(1)] : args;
  const codexArgs = [];
  if (!forwarded.length || forwarded[0] === 'resume') codexArgs.push('--no-daemon');
  if (effort) codexArgs.push('-c', `model_reasoning_effort="${effort}"`);
  codexArgs.push(...forwarded);
  const result = await runChild(codex(), codexArgs, { env: childEnv });
  if (result.signal) {
    // Setelah handler forward dilepas, akhiri wrapper dengan sinyal child yang sama.
    process.kill(process.pid, result.signal);
    return 1;
  }
  if (result.code && effort) ui.say('Codex berhenti dengan error. Jika effort ditolak, coba --effort medium atau lihat cdx doctor.');
  return result.code ?? 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().then(code => { process.exitCode = code; }).catch(error => {
    // Hanya pesan terkontrol; error filesystem/child mentah dapat memuat input sensitif.
    const safe = error.code ? 'Operasi file gagal. Periksa izin/path dengan cdx doctor.' : error.message;
    console.error('cdx: ' + safe); process.exitCode = 1;
  });
}
