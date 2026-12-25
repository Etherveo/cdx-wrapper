# Pemasangan Linux

Untuk mulai dengan wizard, ikuti [README: mulai setup](../README.md#mulai-setup) dan [cara menjawab setiap pertanyaan](../README.md#menjawab-wizard-langkah-demi-langkah). Panduan ini menyediakan jalur manual jika kamu ingin mengerjakan pemasangan Codex, pendaftaran akun, dan PATH secara terpisah.

Semua command pemasangan di bawah dijalankan **dari folder clone repo atau hasil ekstrak release**. Siapkan Node.js >=20, npm bila perlu memasang Codex, terminal interaktif, dan API key Xingchi. Jangan menulis key di command atau file contoh.

Untuk memasang tanpa Git di Linux, unduh `cdx-wrapper-v<versi>.tar.gz` dari [GitHub Releases](https://github.com/Etherveo/cdx-wrapper/releases) lalu ekstrak. Pilih rilis yang menyebut pin path, `--no-daemon`, dan `--effort ultra`. Arsip lama `cdx-warping-v0.1.0.*` mendahului perubahan ini. Lihat [pilihan sumber instalasi](../README.md#tanpa-git-download-release).

## Pilihan yang disarankan: wizard

```sh
./cdx setup
```

Untuk menyetujui pertanyaan `[y/N]`, ketik `y` lalu Enter. Enter saja atau `N` berarti menolak. Pada instalasi baru, setujui pemasangan Codex bila ditawarkan dan penambahan PATH. Saat membuat config, wizard menawarkan model `gpt-6.2-sol` dan effort `medium` sebagai default. Pilihan effort adalah `minimal`, `low`, `medium`, `high`, `xhigh`, `max`, dan `ultra`.

Linux dapat menawarkan penyalinan akun dari `~/.config/codex/accounts`, config dari `~/.codex/config.toml`, dan sesi dari `~/.codex/sessions`. Pilih setiap bagian secara terpisah; untuk mulai tanpa data lama, tolak semuanya. File sumber tetap ada dan tujuan yang sudah ada tidak ditimpa. Pertanyaan sesi bisa muncul meskipun kamu menolak penyalinan akun/config. Config lama yang disalin perlu diperiksa kesesuaiannya dengan Xingchi.

Pada runtime lama, setup interaktif atau update menawarkan [penghentian daemon](../README.md#4-migrasi-daemon-lama) satu kali setelah Codex tersedia. **Jika disetujui, turn aktif di terminal lain yang memakai daemon itu akan putus.** Tekan Enter atau `N` untuk membiarkannya berjalan. `cdx`, `cdx resume`, dan `cdx history` tetap memakai `--no-daemon`.

## Jalur manual

### 1. Periksa Node dan sediakan Codex

```sh
node --version
codex --version
```

Node harus versi 20 atau lebih baru. Jika Codex belum ditemukan, pasang melalui npm:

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

### 3. Simpan key lewat prompt tersembunyi

```sh
"$HOME/.cdx/bin/cdx" daftar sailox
```

`cdx daftar [nama]` meminta nama jika kamu tidak menuliskannya. `cdx login [nama]` tetap tersedia sebagai alias. Gunakan nama tanpa spasi seperti `sailox` atau `kerja-2`. Masukkan key hanya di prompt tersembunyi, lalu tekan Enter. Akun pertama otomatis menjadi akun global. Penggantian key memerlukan konfirmasi.

### 4. Pilih cara memanggil cdx

Kamu sudah bisa memakai launcher dengan path lengkap dari folder proyek mana pun:

```sh
"$HOME/.cdx/bin/cdx" doctor
"$HOME/.cdx/bin/cdx"
```

Tanpa penambahan PATH, doctor akan menandai pemeriksaan PATH dengan `[PERIKSA]`. Jika ingin cukup mengetik `cdx`, cara termudah adalah menjalankan ulang `./cdx setup` dari folder clone/hasil ekstrak dan menyetujui PATH.

**Alternatif manual lanjutan:** saat ini tidak ada command publik khusus untuk memasang PATH saja. Langkah berikut memanggil fungsi internal Node dari folder clone/hasil ekstrak. Pilih **hanya satu** sesuai shell yang kamu pakai; jangan jalankan ketiganya. Fungsi ini mencatat profile untuk uninstall dan memasang blok PATH tanpa duplikasi.

Bash:

```sh
node --input-type=module -e 'import {configurePath} from "./src/path-env.mjs"; import {getPaths} from "./src/paths.mjs"; await configurePath(getPaths(), {shell:"bash"});'
```

Zsh:

```sh
node --input-type=module -e 'import {configurePath} from "./src/path-env.mjs"; import {getPaths} from "./src/paths.mjs"; await configurePath(getPaths(), {shell:"zsh"});'
```

Fish:

```sh
node --input-type=module -e 'import {configurePath} from "./src/path-env.mjs"; import {getPaths} from "./src/paths.mjs"; await configurePath(getPaths(), {shell:"fish"});'
```

Profile yang digunakan: bash `~/.bashrc`; zsh `$ZDOTDIR/.zshrc` atau `~/.zshrc`; fish `$XDG_CONFIG_HOME/fish/config.fish` atau `~/.config/fish/config.fish`. Shell login atau konfigurasi SSH kustom mungkin tidak membaca file tersebut. Jangan menimpa profile yang ada; lihat [troubleshooting PATH](troubleshooting.md#cdx-tidak-dikenali-atau-path-belum-terbaca).

### 5. Buka terminal baru dan periksa

Jika PATH sudah ditambahkan, tutup terminal, buka terminal baru, lalu:

```sh
cdx doctor
```

Baca petunjuk setiap `[PERIKSA]`. Setelah beres, masuk ke folder proyek lalu jalankan `cdx` untuk sesi baru atau `cdx history` untuk melanjutkan sesi. Perintah sehari-hari dan contoh dua terminal ada di [README](../README.md#perintah-sehari-hari).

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

## Data dan perawatan

Akun dan pin tersimpan di `~/.cdx`. Semua akun berbagi config dan riwayat di `~/.cdx/home`. File key baru diberi mode `0600`. Jangan bagikan file akun atau cadangan runtime.

**Instalasi dari arsip** diperbarui dengan mengunduh rilis baru, mengekstraknya ke folder baru, lalu menjalankan `./cdx setup` dari sana. Gunakan runtime yang sama agar akun, pin, dan sesi tetap tersedia.

Untuk jalur Git, `cdx update` memerlukan clone sumber yang bersih dan konfirmasi sebelum `git pull --ff-only`. Setelah itu, cdx memperbarui app dan memeriksa pengaturan daemon. `cdx uninstall` meminta konfirmasi pelepasan app/bin/PATH dan secara default menyimpan data. Penghapusan data adalah pilihan terpisah dengan teks `HAPUS DATA`. Detail ada di [perawatan](../README.md#data-keamanan-dan-perawatan).

Untuk konfigurasi lanjutan, `CDX_ROOT` memilih runtime khusus dan `CDX_CODEX_BIN` memilih binary Codex asli. Gunakan path absolut dan direktori nyata, bukan symlink; jangan arahkan runtime ke home atau root filesystem. Contoh di manual ini mengasumsikan lokasi default dan tidak mengaktifkan override tersebut.
