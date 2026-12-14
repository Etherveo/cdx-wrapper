# Pemasangan macOS

Untuk mulai dengan wizard, ikuti [README: mulai setup](../README.md#mulai-setup) dan [cara menjawab setiap pertanyaan](../README.md#menjawab-wizard-langkah-demi-langkah). Jalur manual di bawah memisahkan pemasangan Codex, login, dan PATH.

Siapkan Node.js >=20, npm bila perlu memasang Codex, terminal interaktif, dan API key Xingchi. Semua command pemasangan dijalankan **dari folder clone repo atau hasil ekstrak release**. Jangan masukkan key ke argumen command atau file contoh.

Untuk memasang tanpa Git, download asset dari [GitHub Releases](https://github.com/Etherveo/cdx-wrapper/releases): **ZIP untuk Windows** atau **tar.gz untuk Linux/macOS**. Ekstrak, lalu buka terminal di folder hasil ekstrak (`cdx-warping-0.1.0` untuk release v0.1.0 yang terbit sebelum rename; `cdx-wrapper-<versi>` untuk release berikutnya) sebelum menjalankan command setup di bawah. Node.js >=20 tetap wajib. Git hanya diperlukan jika memilih clone dan `cdx update`. ZIP juga bisa dipakai di Linux/macOS; jika izin executable hilang saat diekstrak, jalankan `chmod +x ./cdx` sebelum setup. tar.gz mempertahankan izin executable launcher. Lihat [langkah download di README](../README.md#tanpa-git-download-release).

## Pilihan yang disarankan: wizard

```sh
./cdx setup
```

Pada `[y/N]`, ketik **`y` lalu Enter** jika setuju; Enter saja atau `N` berarti tidak. Untuk instalasi baru, setujui pemasangan Codex bila ditawarkan serta penambahan PATH. Ketika config dibuat/diganti, wizard menanyakan model lalu effort sebelum akun. Enter pada kedua pertanyaan itu memakai `gpt-6.2-sol` dan `medium`.

macOS ditampilkan sebagai `darwin` pada banner. Wizard tidak menawarkan migrasi Linux atau adopsi Windows. Runtime cdx berada di `~/.cdx`, terpisah dari config dan sesi Codex utama di `~/.codex`.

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

Lewati pemasangan jika Codex sudah tersedia. Pastikan `codex --version` bekerja sebelum melanjutkan. Jika Node/npm baru dipasang, terminal baru mungkin diperlukan.

### 2. Siapkan aplikasi cdx

```sh
./cdx setup --manual
```

Mode ini menyalin app/launcher ke `~/.cdx`, menyiapkan folder/state, dan membuat config default jika belum ada. Model default `gpt-6.2-sol`, effort `medium`; config yang sudah ada dipertahankan. Mode ini tidak memasang Codex, meminta model/effort atau key, membaca instalasi lama, mengubah PATH, atau menjalankan doctor otomatis.

### 3. Simpan key secara interaktif

```sh
"$HOME/.cdx/bin/cdx" login sailox
```

Pada `API key Xingchi (input tersembunyi): `, ketik atau tempel key sendiri lalu Enter. Tidak ada karakter atau tanda bintang di layar; itu normal. Pada instalasi baru, akun pertama otomatis aktif. Mengganti key akun yang sudah ada perlu konfirmasi. Jika sudah ada akun aktif, ada konfirmasi tambahan untuk menjadikan akun yang disimpan aktif. Lihat [aturan login](../README.md#akun-dan-dua-terminal).

### 4. Pilih cara memanggil cdx

Tanpa mengubah PATH, gunakan path lengkap dari folder proyek:

```sh
"$HOME/.cdx/bin/cdx" doctor
"$HOME/.cdx/bin/cdx"
```

Doctor akan menandai PATH dengan `[PERIKSA]` jika folder bin cdx belum ada di PATH terminal. Untuk menambahkannya melalui wizard, jalankan ulang `./cdx setup` dari folder clone/hasil ekstrak, pertahankan config, dan setujui penambahan PATH.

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

## Config, data, dan perawatan

`cdx config` menampilkan lokasi config. `cdx config --open` meminta persetujuan lalu memakai `/usr/bin/open` untuk membuka config dengan aplikasi default. Jika file `.toml` belum memiliki aplikasi yang sesuai, buka lokasi tersebut melalui editor pilihanmu.

Key disimpan lokal dalam file akun dengan mode `0600`, bukan dienkripsi. Akun berbagi config dan sesi dalam `~/.cdx/home`; `--account` hanya memilih key proses tersebut. Jika membawa data dari perangkat lain, buat cadangan dan jaga izin file; login ulang melalui prompt bisa lebih mudah daripada memindahkan file key.

**Instalasi ZIP/arsip tidak bisa update otomatis** dan `cdx update` akan menolak. Download release baru dari [GitHub Releases](https://github.com/Etherveo/cdx-wrapper/releases), ekstrak ke folder baru, lalu jalankan setup lagi dari sana dengan command yang sama. Gunakan runtime yang sama dan tolak penggantian config agar akun, config, sesi, dan akun aktif dipertahankan. Di Windows, setujui adopsi instalasi agar setup berlanjut.

Untuk jalur Git, `cdx update` hanya memperbarui app dari clone bersih setelah konfirmasi. Codex CLI dikelola terpisah melalui npm. `cdx uninstall` secara default mempertahankan akun/config/sesi; penghapusan data perlu persetujuan tambahan dan teks `HAPUS DATA`. Lihat [perawatan](../README.md#data-keamanan-dan-perawatan) dan [troubleshooting](troubleshooting.md).

Contoh di sini memakai lokasi default. Untuk kebutuhan lanjutan, `CDX_ROOT` dapat memilih folder runtime khusus; gunakan path absolut dan direktori nyata, bukan home, root filesystem, atau symlink. `CDX_CODEX_BIN` dapat memilih path absolut binary Codex asli, bukan launcher cdx.

CI macOS pada Node 20 dan 24 sudah lulus, tetapi dukungan macOS belum diuji langsung pada perangkat asli.
