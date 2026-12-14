# Pemasangan Linux

Untuk mulai dengan wizard, ikuti [README: mulai setup](../README.md#mulai-setup) dan [cara menjawab setiap pertanyaan](../README.md#menjawab-wizard-langkah-demi-langkah). Panduan ini menyediakan jalur manual jika kamu ingin mengerjakan pemasangan Codex, login, dan PATH secara terpisah.

Semua command pemasangan di bawah dijalankan **dari folder clone repo atau hasil ekstrak release**. Siapkan Node.js >=20, npm bila perlu memasang Codex, terminal interaktif, dan API key Xingchi. Jangan menulis key di command atau file contoh.

Untuk memasang tanpa Git, download asset dari [GitHub Releases](https://github.com/Etherveo/cdx-wrapper/releases): **ZIP untuk Windows** atau **tar.gz untuk Linux/macOS**. Ekstrak, lalu buka terminal di folder hasil ekstrak (`cdx-warping-0.1.0` untuk release v0.1.0 yang terbit sebelum rename; `cdx-wrapper-<versi>` untuk release berikutnya) sebelum menjalankan command setup di bawah. Node.js >=20 tetap wajib. Git hanya diperlukan jika memilih clone dan `cdx update`. ZIP juga bisa dipakai di Linux/macOS; jika izin executable hilang saat diekstrak, jalankan `chmod +x ./cdx` sebelum setup. tar.gz mempertahankan izin executable launcher. Lihat [langkah download di README](../README.md#tanpa-git-download-release).

## Pilihan yang disarankan: wizard

```sh
./cdx setup
```

Pada konfirmasi `[y/N]`, ketik **`y` lalu Enter** untuk menyetujui. Enter saja atau `N` berarti tidak. Untuk instalasi baru, setujui pemasangan Codex bila ditawarkan dan penambahan PATH. Model dan effort ditanyakan sebelum akun jika config akan dibuat/diganti; Enter memakai `gpt-6.2-sol` dan `medium`.

Linux dapat menawarkan penyalinan akun dari `~/.config/codex/accounts`, config dari `~/.codex/config.toml`, dan sesi dari `~/.codex/sessions`. Pilih setiap bagian secara terpisah; untuk mulai tanpa data lama, tolak semuanya. File sumber tetap ada dan tujuan yang sudah ada tidak ditimpa. Pertanyaan sesi bisa muncul meskipun kamu menolak penyalinan akun/config. Config lama yang disalin perlu diperiksa kesesuaiannya dengan Xingchi.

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

Jika Codex sudah ada, lewati pemasangan itu. Pastikan `codex --version` dapat dijalankan; masalah izin npm atau PATH perlu diselesaikan terlebih dahulu. Jangan memakai path Node nvm yang ditulis tetap karena dapat berubah saat versi Node diganti.

### 2. Siapkan aplikasi cdx

```sh
./cdx setup --manual
```

Mode ini menyalin app dan launcher ke `~/.cdx`, menyiapkan folder/state, dan membuat config dari template jika belum ada. Default model `gpt-6.2-sol`, effort `medium`. Config yang sudah ada dipertahankan. Tidak ada pertanyaan model/effort, pemasangan Codex, migrasi, login, perubahan PATH, atau checklist doctor otomatis. Untuk mengganti model kemudian, jalankan `cdx --model sol`, `cdx --model sol61`, atau `cdx --model astra`; ketiganya mengubah `model` dan `review_model` persisten di config.

### 3. Simpan key lewat prompt tersembunyi

```sh
"$HOME/.cdx/bin/cdx" login sailox
```

Ketik atau tempel key sendiri pada `API key Xingchi (input tersembunyi): `, lalu Enter. Karakter maupun tanda bintang tidak tampil; itu normal. Akun pertama pada instalasi baru langsung aktif. Jika akun `sailox` sudah ada, penggantian key memerlukan konfirmasi. Jika sudah ada akun aktif, login juga menanyakan apakah akun yang disimpan ingin dijadikan aktif. Lihat [aturan login](../README.md#akun-dan-dua-terminal).

### 4. Pilih cara memanggil cdx

Kamu sudah bisa memakai launcher dengan path lengkap dari folder proyek mana pun:

```sh
"$HOME/.cdx/bin/cdx" doctor
"$HOME/.cdx/bin/cdx"
```

Tanpa penambahan PATH, doctor akan menandai pemeriksaan PATH dengan `[PERIKSA]`. Jika ingin cukup mengetik `cdx`, cara termudah adalah menjalankan ulang `./cdx setup` dari folder clone/hasil ekstrak dan menyetujui PATH; pertahankan config saat ditanya.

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

## Data dan perawatan

Akun/config/sesi berada di `~/.cdx`, dengan config dan sesi bersama dalam `~/.cdx/home`. File key baru diberi mode `0600`; jangan bagikan file akun atau cadangan runtime. `--account` memilih key hanya untuk proses itu, sedangkan `cdx use nama` mengganti default proses baru.

**Instalasi ZIP/arsip tidak bisa update otomatis** dan `cdx update` akan menolak. Download release baru dari [GitHub Releases](https://github.com/Etherveo/cdx-wrapper/releases), ekstrak ke folder baru, lalu jalankan setup lagi dari sana dengan command yang sama. Gunakan runtime yang sama dan tolak penggantian config agar akun, config, sesi, dan akun aktif dipertahankan. Di Windows, setujui adopsi instalasi agar setup berlanjut.

Untuk jalur Git, `cdx update` memerlukan clone sumber yang bersih dan konfirmasi sebelum `git pull --ff-only`; hanya app diperbarui. `cdx uninstall` meminta konfirmasi pelepasan app/bin/PATH dan secara default menyimpan data. Penghapusan data adalah pilihan terpisah dengan teks `HAPUS DATA`. Detail ada di [perawatan](../README.md#data-keamanan-dan-perawatan).

Untuk konfigurasi lanjutan, `CDX_ROOT` memilih runtime khusus dan `CDX_CODEX_BIN` memilih binary Codex asli. Gunakan path absolut dan direktori nyata, bukan symlink; jangan arahkan runtime ke home atau root filesystem. Contoh di manual ini mengasumsikan lokasi default dan tidak mengaktifkan override tersebut.
