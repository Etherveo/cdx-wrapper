# Pemasangan macOS

Untuk mulai dengan wizard, ikuti [README: mulai setup](../README.md#mulai-setup) dan [cara menjawab setiap pertanyaan](../README.md#menjawab-wizard-langkah-demi-langkah). Jalur manual di bawah memisahkan pemasangan Codex, pendaftaran akun, dan PATH.

Siapkan Node.js >=20, npm bila perlu memasang Codex, terminal interaktif, dan API key Xingchi. Semua command pemasangan dijalankan **dari folder clone repo atau hasil ekstrak release**. Jangan masukkan key ke argumen command atau file contoh.

Untuk memasang tanpa Git di macOS, unduh `cdx-wrapper-v<versi>.tar.gz` dari [GitHub Releases](https://github.com/Etherveo/cdx-wrapper/releases) lalu ekstrak. Pilih rilis yang menyebut pin path, `--no-daemon`, dan `--effort ultra`. Arsip lama `cdx-warping-v0.1.0.*` mendahului perubahan ini. Lihat [pilihan sumber instalasi](../README.md#tanpa-git-download-release).

## Pilihan yang disarankan: wizard

```sh
./cdx setup
```

Untuk menyetujui pertanyaan `[y/N]`, ketik `y` lalu Enter. Enter saja atau `N` berarti menolak. Pada instalasi baru, setujui pemasangan Codex bila ditawarkan dan penambahan PATH. Saat membuat config, wizard menawarkan model `gpt-6.2-sol` dan effort `medium` sebagai default. Pilihan effort adalah `minimal`, `low`, `medium`, `high`, `xhigh`, `max`, dan `ultra`.

macOS ditampilkan sebagai `darwin` pada banner. Wizard tidak menawarkan migrasi Linux atau adopsi Windows. Runtime cdx berada di `~/.cdx`, terpisah dari config dan sesi Codex utama di `~/.codex`.

Pada runtime lama, setup interaktif atau update menawarkan [penghentian daemon](../README.md#4-migrasi-daemon-lama) satu kali setelah Codex tersedia. **Jika disetujui, turn aktif di terminal lain yang memakai daemon itu akan putus.** Tekan Enter atau `N` untuk membiarkannya berjalan. `cdx`, `cdx resume`, dan `cdx history` tetap memakai `--no-daemon`.

## Jalur manual

### 1. Periksa Node dan sediakan Codex

```sh
node --version
codex --version
```

Node harus versi 20 atau lebih baru. Jika Codex belum ditemukan, jalankan:

```sh
npm install -g @openai/codex
```

Jika Codex sudah terpasang, periksa apakah `codex --help` mencantumkan `--no-daemon`. Jika belum, perbarui Codex CLI sebelum membuka sesi interaktif. Setelah mengubah PATH, buka terminal baru.

### 2. Siapkan aplikasi cdx

```sh
./cdx setup --manual
```

Mode manual menyalin app dan launcher ke `~/.cdx` serta membuat config default bila belum ada. Setup dan update menetapkan `daemon_auto_start = false` di `[features]`. Jika config lama perlu diubah, cdx membuat `config.toml.backup-<waktu>` dulu dan mempertahankan pengaturan lain. Jika nilainya sudah `false`, cdx melewati penulisan.

`setup --manual` tidak memasang Codex, mendaftarkan akun, mengubah PATH, atau menjalankan doctor. Tawaran stop daemon ditunda sampai setup interaktif atau update berikutnya.

### 3. Simpan key secara interaktif

```sh
"$HOME/.cdx/bin/cdx" daftar sailox
```

`cdx daftar [nama]` meminta nama jika kamu tidak menuliskannya. `cdx login [nama]` tetap tersedia sebagai alias. Gunakan nama tanpa spasi seperti `sailox` atau `kerja-2`. Masukkan key hanya di prompt tersembunyi, lalu tekan Enter. Akun pertama otomatis menjadi akun global. Penggantian key memerlukan konfirmasi.

### 4. Pilih cara memanggil cdx

Tanpa mengubah PATH, gunakan path lengkap dari folder proyek:

```sh
"$HOME/.cdx/bin/cdx" doctor
"$HOME/.cdx/bin/cdx"
```

Doctor akan menandai PATH dengan `[PERIKSA]` jika folder bin cdx belum ada di PATH terminal. Untuk menambahkannya melalui wizard, jalankan ulang `./cdx setup` dari folder clone/hasil ekstrak dan setujui penambahan PATH.

**Alternatif manual lanjutan:** belum ada command publik khusus PATH saja; langkah ini memakai fungsi internal Node dari folder clone/hasil ekstrak. Jalankan **hanya satu** command sesuai shell. Fungsi tersebut menambahkan blok PATH tanpa duplikasi serta mencatat profile untuk uninstall.

Zsh (shell bawaan pada macOS baru):

```sh
node --input-type=module -e 'import {configurePath} from "./src/path-env.mjs"; import {getPaths} from "./src/paths.mjs"; await configurePath(getPaths(), {shell:"zsh"});'
```

Bash:

```sh
node --input-type=module -e 'import {configurePath} from "./src/path-env.mjs"; import {getPaths} from "./src/paths.mjs"; await configurePath(getPaths(), {shell:"bash"});'
```

Fish:

```sh
node --input-type=module -e 'import {configurePath} from "./src/path-env.mjs"; import {getPaths} from "./src/paths.mjs"; await configurePath(getPaths(), {shell:"fish"});'
```

Zsh memakai `$ZDOTDIR/.zshrc` atau `~/.zshrc`; bash macOS memakai `~/.bash_profile`; fish memakai `$XDG_CONFIG_HOME/fish/config.fish` atau `~/.config/fish/config.fish`. Shell kustom mungkin perlu pengaturan sendiri. Gunakan path nyata: profile atau direktori yang berupa symlink dapat ditolak.

### 5. Buka terminal baru dan periksa

Setelah PATH diatur, tutup terminal, buka terminal baru, lalu:

```sh
cdx doctor
```

Perbaiki baris `[PERIKSA]` sesuai petunjuk. Dari folder proyek, `cdx` memulai sesi baru dan `cdx history` membuka pemilih sesi lama. Opsi `--all`, `--last`, serta contoh dua akun dijelaskan di [README](../README.md#mulai-memakai-codex).

### 6. Pilih akun dari folder proyek

Urutan prioritasnya **session > pin path terpanjang > global**. `--session` mengalahkan `CDX_ACCOUNT` dan hanya berlaku untuk satu proses. `--account` adalah alias usang `--session`. Letakkan `--session`, `--account`, `--effort`, dan `--model` sebelum argumen Codex pertama.

Contoh ini memakai akun `sailox` dan `kerja` yang sudah terdaftar, PATH yang sudah siap, dan `CDX_ACCOUNT` yang kosong.

```sh
cdx use --global sailox
cdx use kerja
cdx current
cdx --session sailox --effort ultra history --last
cdx current
cdx use --unset
```

Kedua pemanggilan `current` menampilkan `kerja`. Hanya proses `history` memakai `sailox` dengan effort `ultra`. Semua bentuk `cdx use` selesai tanpa membuka sesi. Mengganti akun global mempertahankan pin dan menyebut jumlah pin yang berbeda jika ada.

Pin di `~/.cdx/path-accounts.json` berlaku untuk subfolder. Pin terdekat menang. `cdx use --unset` melepas pin folder saat ini saja sehingga pin induk atau akun global berlaku lagi. cdx membedakan huruf besar dan kecil pada path POSIX. Lihat [contoh dua terminal](../README.md#akun-dan-dua-terminal).

## Config, data, dan perawatan

`cdx config` menampilkan lokasi config. `cdx config --open` meminta persetujuan lalu memakai `/usr/bin/open` untuk membuka config dengan aplikasi default. Jika file `.toml` belum memiliki aplikasi yang sesuai, buka lokasi tersebut melalui editor pilihanmu.

Key disimpan lokal dalam file akun dengan mode `0600`, bukan dienkripsi. Akun berbagi config dan sesi dalam `~/.cdx/home`. Jika membawa data dari perangkat lain, buat cadangan dan jaga izin file. Pendaftaran ulang melalui prompt bisa lebih mudah daripada memindahkan file key.

**Instalasi dari arsip** diperbarui dengan mengunduh rilis baru, mengekstraknya ke folder baru, lalu menjalankan `./cdx setup` dari sana. Gunakan runtime yang sama agar akun, pin, dan sesi tetap tersedia.

Untuk jalur Git, `cdx update` memperbarui app dari clone bersih setelah konfirmasi dan memeriksa pengaturan daemon. Codex CLI dikelola terpisah melalui npm. `cdx uninstall` secara default mempertahankan akun, pin, config, sesi, dan state. Penghapusan data perlu persetujuan tambahan dan teks `HAPUS DATA`. Lihat [perawatan](../README.md#data-keamanan-dan-perawatan) dan [troubleshooting](troubleshooting.md).

Contoh di sini memakai lokasi default. Untuk kebutuhan lanjutan, `CDX_ROOT` dapat memilih folder runtime khusus; gunakan path absolut dan direktori nyata, bukan home, root filesystem, atau symlink. `CDX_CODEX_BIN` dapat memilih path absolut binary Codex asli, bukan launcher cdx.

CI mencakup macOS dengan Node 20 dan 24. Pengujian langsung di perangkat macOS tetap diperlukan.
