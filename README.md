# cdx-wrapper

`cdx` adalah wrapper kecil untuk menjalankan **Codex CLI asli** memakai API Xingchi. Tampilan percakapan, pemilihan riwayat, dan fitur bekerja dengan kode berasal dari Codex CLI. Xingchi adalah penyedia API yang dihubungi Codex; kamu perlu menyiapkan API key Xingchi sendiri.

Di cdx, **akun** berarti nama lokal untuk sebuah key, misalnya `sailox` atau `kerja`. Nama ini memudahkanmu memilih key tanpa mengetiknya setiap kali membuka Codex. Akun cdx bukan akun login baru di layanan Xingchi.

Setup menyimpan aplikasi, key, config, dan sesi di `~/.cdx` pada Linux/macOS atau `%USERPROFILE%\.cdx` pada Windows. Codex yang dibuka lewat cdx memakai home terpisah, yaitu `.cdx/home`. Pada instalasi baru, config dan sesi Codex utama di `~/.codex` tidak diubah. Di Linux, wizard dapat menawarkan **penyalinan** data lama; kamu boleh menolaknya.

Folder hasil **clone repo** atau **ekstrak release** adalah sumber setup. Hasil **setup** adalah salinan aplikasi di `.cdx/app` dan launcher di `.cdx/bin`. Setelah PATH siap, kamu bisa menjalankan `cdx` dari folder proyek mana pun. Simpan clone jika ingin memakai `cdx update` nanti; instalasi ZIP/arsip diperbarui dengan download release baru dan setup ulang.

## Sebelum mulai

Siapkan:

- **Git** hanya jika memilih clone repo dan `cdx update`. Jalur download release di bawah tidak memerlukan Git.
- **Node.js versi 20 atau lebih baru**. Sertakan **npm** jika wizard perlu memasang Codex CLI. cdx tidak memasang Node.js.
- **Terminal interaktif**: PowerShell pada Windows, atau terminal bash/zsh/fish pada Linux/macOS.
- **API key Xingchi** yang siap dimasukkan saat diminta. Jangan tempelkan key ke chat, repo, argumen command, atau file contoh.
- Koneksi internet untuk clone/download release, pemasangan Codex melalui npm bila diperlukan, dan penggunaan API.

Periksa `node --version` dan `npm --version`, serta `git --version` jika memilih clone. Jika alat yang diperlukan belum dikenali, pasang lalu buka terminal baru sebelum melanjutkan. cdx sendiri tidak memerlukan `npm install` di folder sumber atau langkah build.

## Mulai setup

Pilih jalur tanpa Git di bawah atau blok clone sesuai sistemmu. Blok clone melakukan clone, masuk ke folder clone, lalu membuka wizard. Jika repo sudah di-clone, masuk ke folder itu dan jalankan baris setup saja.

### Tanpa Git: download release

1. Buka [GitHub Releases](https://github.com/Etherveo/cdx-wrapper/releases). Release saat ini, **v0.1.0**, terbit sebelum repo diganti namanya, jadi asset-nya masih **`cdx-warping-v0.1.0.zip` untuk Windows** atau **`cdx-warping-v0.1.0.tar.gz` untuk Linux/macOS**. Release berikutnya memakai nama `cdx-wrapper-v<versi>`.
2. Ekstrak arsip, lalu buka terminal di folder hasil ekstrak (**`cdx-warping-0.1.0`** untuk v0.1.0, `cdx-wrapper-<versi>` untuk release berikutnya) yang berisi `cdx`, `cdx.cmd`, `src/`, dan `README.md`. Git tidak diperlukan; **Node.js >=20 tetap wajib**.
3. Jalankan setup sesuai OS dengan command yang sama seperti jalur clone:

| Sistem | Command dari folder hasil ekstrak |
| --- | --- |
| Windows (PowerShell) | `.\cdx.cmd setup` |
| Linux | `./cdx setup` |
| macOS | `./cdx setup` |

ZIP juga bisa dipakai di Linux/macOS. Beberapa aplikasi pengekstrak ZIP tidak mempertahankan izin executable; jika `./cdx setup` ditolak dengan `Permission denied`, jalankan `chmod +x ./cdx` lalu ulangi. Asset tar.gz mempertahankan izin executable launcher `cdx`.

Lanjutkan ke [cara menjawab wizard](#menjawab-wizard-langkah-demi-langkah). **Instalasi ZIP/arsip tidak bisa update otomatis**: `cdx update` akan menolak dan menampilkan petunjuk. Untuk memperbarui, download release baru dari halaman yang sama, ekstrak ke folder baru, buka terminal di sana, lalu jalankan setup lagi. Akun, config, sesi, dan akun aktif dipertahankan jika memakai runtime yang sama dan menjawab **Enter/`N`** saat ditanya mengganti config. Di Windows, setujui adopsi instalasi dengan **`y` lalu Enter** agar setup berlanjut.

### Windows — PowerShell

```powershell
git clone https://github.com/Etherveo/cdx-wrapper.git
cd cdx-wrapper
.\cdx.cmd setup
```

### Linux

```sh
git clone https://github.com/Etherveo/cdx-wrapper.git
cd cdx-wrapper
./cdx setup
```

### macOS

```sh
git clone https://github.com/Etherveo/cdx-wrapper.git
cd cdx-wrapper
./cdx setup
```

## Menjawab wizard, langkah demi langkah

**Pada semua pertanyaan `[y/N]`, ketik `y` lalu tekan Enter jika ingin menyetujui. Menekan Enter saja atau mengetik `N` lalu Enter berarti tidak.** Jangan menekan Enter terus-menerus: pemasangan Codex dan penambahan PATH membutuhkan jawaban `y` jika kamu menginginkannya.

Pada pertanyaan dengan nilai default seperti `Model [gpt-6.2-sol]`, Enter memakai nilai dalam kurung siku. Pertanyaan nama akun dan key tidak punya default; keduanya perlu diisi. Prompt di bawah mengikuti urutan wizard. Beberapa hanya muncul jika kondisi yang disebutkan terpenuhi.

### 1. Baca informasi lingkungan

Wizard selalu menampilkan platform/arsitektur, versi Node, shell, dan lokasi runtime. Bentuknya seperti ini, dengan nilai sesuai perangkatmu:

```text
cdx: <platform>/<arsitektur>, Node <versi>, shell <shell>. Runtime: <folder .cdx>
```

Tidak perlu mengetik jawaban. `win32` berarti Windows dan `darwin` berarti macOS. Pastikan lokasi runtime adalah folder cdx yang ingin kamu pakai.

### 2. Pasang Codex jika belum ditemukan

**Hanya jika Codex belum ditemukan**, muncul pesan `Codex CLI belum ditemukan di PATH.` lalu:

```text
Pasang Codex melalui npm sekarang? [y/N]:
```

Untuk instalasi baru, ketik **`y` lalu Enter**. Wizard menjalankan `npm install -g @openai/codex`. Jika Codex sudah ditemukan, langkah ini dilewati.

Enter saja atau `N` melewati pemasangan, tetapi wizard tetap melanjutkan. cdx belum bisa membuka Codex sampai binary Codex tersedia. Jika npm gagal atau belum ada, perbaiki Node/npm lalu ulangi setup. Jika muncul pesan Codex belum terlihat di PATH terminal ini, lanjutkan dan periksa lagi dari terminal baru setelah setup.

### 3. Pilih apakah memakai data instalasi lama

**Langkah ini hanya muncul jika data lama terdeteksi.** Pada instalasi baru tanpa data lama, tidak ada pertanyaan di sini.

**Windows:** jika folder `accounts` atau `home` sudah ada di runtime `.cdx`, wizard menampilkan pesan instalasi lama ditemukan dan bertanya:

```text
Adopsi instalasi ini dan perbarui app/launcher? [y/N]:
```

Ketik `y` lalu Enter jika ingin melanjutkan menggunakan runtime tersebut, termasuk saat mengulang setup. Akun, config, dan sesi dipakai di tempat; app dan launcher diperbarui. Enter saja atau `N` **membatalkan setup** pada langkah ini. Penggantian config tetap ditanyakan terpisah pada langkah 4.

**Linux:** pertanyaan berikut dapat muncul secara terpisah:

| Prompt persis | Kapan muncul | Jawaban dan hasil |
| --- | --- | --- |
| `Salin akun dan pemilih aktif dari wrapper Linux lama? [y/N]:` | Ada folder `~/.config/codex/accounts` | `y` menyalin akun, serta pemilih aktif bila tersedia. Enter/`N` melewati penyalinan. |
| `Salin config Codex lama bila tujuan masih kosong? [y/N]:` | Ada `~/.codex/config.toml` | `y` menyalin config bila tujuan belum ada. Enter/`N` melewati penyalinan. |
| `Salin juga sesi lama? Ukurannya dapat besar. [y/N]:` | Salah satu sumber akun/config di atas terdeteksi dan ada `~/.codex/sessions` | `y` menyalin sesi yang belum ada di tujuan. Enter/`N` melewati penyalinan. Pertanyaan ini bisa muncul walau kamu menolak penyalinan akun/config. |

Jika ingin mulai dengan config Xingchi baru dan tidak membutuhkan data lama, pilih **Enter atau `N`** pada pertanyaan Linux tersebut. Jika memang ingin membawa data lama, pilih `y` hanya untuk bagian yang diperlukan. File sumber tidak dihapus dan tujuan yang sudah ada dilewati. Config hasil salinan belum tentu sesuai Xingchi; periksa sebelum memakainya.

Pada macOS, wizard tidak menawarkan migrasi Linux atau adopsi Windows.

### 4. Tentukan apakah config perlu diganti

**Hanya jika config cdx sudah ada**, termasuk config hasil salinan di langkah 3:

```text
Config sudah ada. Ganti dengan template Xingchi baru? Salinan cadangan akan dibuat. [y/N]:
```

Rekomendasi saat mengulang setup hanya untuk memperbaiki Codex/PATH: **Enter atau `N`**, agar config yang ada dipertahankan. Pertanyaan model dan effort kemudian dilewati.

Ketik `y` lalu Enter jika memang ingin mengganti seluruh config dengan template Xingchi baru. Sebelum penggantian, config lama disimpan di folder yang sama dengan nama `config.toml.backup-<waktu>`. Jika belum ada config, pertanyaan ini dilewati dan wizard langsung membuat config pada langkah berikutnya.

### 5. Pilih model dan effort

**Hanya ketika config akan dibuat atau diganti**, wizard bertanya secara berurutan:

```text
Model [gpt-6.2-sol]:
Effort [medium] (minimal/low/medium/high/xhigh/max):
```

Untuk mulai dengan default template, **tekan Enter pada masing-masing pertanyaan**: model `gpt-6.2-sol` dan effort `medium`. Effort mengatur tingkat penalaran yang diminta ke model. Jika sudah tahu model atau effort yang ingin dipakai, ketik nilainya lalu Enter. Model juga dipakai untuk `review_model` dalam config.

Pilihan effort yang diterima cdx adalah `minimal`, `low`, `medium`, `high`, `xhigh`, dan `max`. Dukungan sebenarnya bergantung pada Codex dan model Xingchi. Nilai yang diterima wizard belum membuktikan model tersedia pada API; cdx tidak mengganti effort yang ditolak secara diam-diam.

### 6. Buat akun pertama dan masukkan key

**Hanya jika belum ada akun tersimpan**, muncul:

```text
Nama akun (contoh: sailox):
API key Xingchi (input tersembunyi):
```

Pada nama akun, ketik misalnya **`sailox` lalu Enter**. Gunakan nama sederhana tanpa spasi; nama dapat berisi huruf, angka, titik, `_`, atau `-`, harus diawali huruf/angka, maksimal 64 karakter, dan tidak boleh berakhir dengan titik. Nama perangkat Windows seperti `CON` tidak boleh dipakai. Enter kosong bukan pilihan nama yang valid.

Pada prompt key, **ketik atau tempel API key Xingchi milikmu, lalu Enter**. Karakter maupun tanda bintang **tidak muncul di layar; itu normal**. Masukkan key satu baris tanpa spasi atau kutip. Jangan mengetik teks contoh sebagai key.

Pada instalasi baru, akun pertama otomatis menjadi akun aktif dan muncul pesan `Akun tersimpan.`. Jika akun sudah ada, wizard melewati login; untuk menambah atau mengganti key nanti gunakan `cdx login` seperti dijelaskan di bagian [akun dan dua terminal](#akun-dan-dua-terminal).

### 7. Pilih akun aktif bila belum ditetapkan

**Hanya jika sudah ada akun tersimpan tetapi pemilih akun aktif belum ada**, muncul:

```text
Pilih nama akun aktif (lihat akun yang sudah diadopsi):
```

Ketik **nama akun yang sudah tersimpan**, misalnya `sailox`, lalu Enter. Tidak ada default; Enter kosong tidak memilih akun. Penulisan nama harus sama dengan akun yang tersedia. Jika belum tahu namanya, batalkan dengan Ctrl+C, jalankan `./cdx list` (Linux/macOS) atau `.\cdx.cmd list` (PowerShell) dari folder clone/hasil ekstrak, lalu ulangi setup.

Langkah ini dilewati jika akun pertama baru dibuat dan sudah aktif, atau akun aktif sudah ditetapkan sebelumnya.

### 8. Tambahkan cdx ke PATH

Wizard bertanya:

```text
Tambahkan folder bin cdx ke PATH pengguna? [y/N]:
```

Untuk penggunaan biasa, ketik **`y` lalu Enter** supaya command `cdx` dapat dipanggil dari folder mana pun. Windows menambahkan `.cdx\bin` ke User PATH. Linux/macOS menambahkan blok PATH ke profile bash/zsh/fish yang terdeteksi. Buka terminal baru agar perubahan terbaca.

Enter saja atau `N` tidak mengubah PATH. Aplikasi tetap tersalin, tetapi kamu perlu memanggil launcher dengan path lengkap atau mengulang setup untuk menyetujui PATH. Jika shell terdeteksi sebagai `unknown`, ikuti [troubleshooting PATH](docs/troubleshooting.md#cdx-tidak-dikenali-atau-path-belum-terbaca).

### 9. Baca checklist doctor

Setelah pertanyaan PATH, wizard menjalankan pemeriksaan. Tidak perlu mengetik jawaban:

- **`[OK]`** berarti pemeriksaan lokal tersebut terpenuhi.
- **`[PERIKSA]`** berarti ada yang perlu diperbaiki; baca petunjuk di baris yang sama.

Doctor memeriksa antara lain Node, binary Codex, PATH terminal, folder runtime, config, akun aktif, dan izin file akun. `[PERIKSA] PATH terminal memuat bin cdx` dapat muncul karena terminal saat ini belum membaca PATH baru. Periksa ulang setelah membuka terminal baru.

Doctor tidak menguji apakah key diterima API, saldo/kuota Xingchi, ketersediaan model, atau semua fitur Codex. Di Windows, izin akses akun (ACL) juga perlu diverifikasi manual jika ada peringatan.

### 10. Buka terminal baru

Wizard menampilkan:

```text
Setup selesai. Buka terminal baru, lalu jalankan cdx. Jika checklist belum lulus, ikuti petunjuk perbaikannya.
```

**Tutup terminal, buka terminal baru, lalu jalankan `cdx doctor`.** Pesan selesai saja belum berarti semua pemeriksaan lulus. Selesaikan baris `[PERIKSA]` yang masih ada sebelum mulai bekerja.

### Contoh alur instalasi baru

Contoh skematis ini mengasumsikan **Node/npm sudah tersedia, Codex belum ada, serta belum ada config, akun, atau data lama**. Teks dalam `<...>` adalah keterangan, bukan sesuatu yang diketik. Output npm dan rincian doctor disingkat karena berbeda menurut perangkat.

```text
cdx: <platform>/<arsitektur>, Node <versi>, shell <shell>. Runtime: <folder .cdx>
Codex CLI belum ditemukan di PATH.
Pasang Codex melalui npm sekarang? [y/N]: y
<proses pemasangan npm>
Model [gpt-6.2-sol]: <tekan Enter>
Effort [medium] (minimal/low/medium/high/xhigh/max): <tekan Enter>
Nama akun (contoh: sailox): sailox
API key Xingchi (input tersembunyi): <tempel key sendiri; input tidak terlihat; tekan Enter>
Akun tersimpan.
Tambahkan folder bin cdx ke PATH pengguna? [y/N]: y
<checklist doctor; baca baris [OK] dan [PERIKSA] yang muncul>
Setup selesai. Buka terminal baru, lalu jalankan cdx. Jika checklist belum lulus, ikuti petunjuk perbaikannya.
```

Jika Codex sudah terpasang, pertanyaan pemasangan tidak muncul. Pertanyaan adopsi, migrasi, penggantian config, dan pemilihan akun aktif hanya muncul sesuai kondisi pada langkah di atas.

## Mulai memakai Codex

Dari terminal baru, jalankan:

```sh
cdx doctor
```

Jika pemeriksaan sudah beres, masuk ke folder proyek yang ingin dikerjakan lalu jalankan:

```sh
cdx
```

Ini membuka sesi interaktif baru di Codex CLI dengan akun aktif cdx. UI dan fitur yang tersedia mengikuti versi Codex yang terpasang.

Untuk melihat dan melanjutkan percakapan sebelumnya:

```sh
cdx history
cdx history --all
cdx history --last
```

`cdx history` meneruskan ke **`codex resume` asli**, yang membuka pemilih sesi (picker) Codex. Secara default, riwayat difilter menurut folder kerja saat ini. `--all` menampilkan sesi dari folder lain; `--last` melanjutkan sesi terakhir yang sesuai filter tanpa picker. `cdx resume` juga diteruskan langsung ke Codex. Detail opsi mengikuti [referensi CLI Codex](https://developers.openai.com/codex/cli/reference/#codex-resume).

Pada instalasi baru, riwayat cdx kosong sampai kamu membuat sesi. Sesi Codex utama tidak otomatis muncul karena cdx memakai home terpisah.

## Perintah sehari-hari

| Perintah | Kegunaan |
| --- | --- |
| `cdx` | Buka sesi baru dengan akun aktif. |
| `cdx history` | Pilih dan lanjutkan sesi lama; gunakan `--all` atau `--last` sesuai kebutuhan. |
| `cdx login` / `cdx login kerja` | Simpan key lewat input tersembunyi; bentuk kedua sudah memberikan nama akun. |
| `cdx list` | Lihat nama akun tanpa key; `*` menandai akun yang dipilih. |
| `cdx use sailox` | Jadikan `sailox` akun aktif untuk proses baru. |
| `cdx current` | Tampilkan nama akun yang akan dipakai. |
| `cdx --account kerja` | Buka Codex dengan akun `kerja` hanya untuk proses ini. |
| `cdx --effort high` | Gunakan effort `high` hanya untuk proses ini. |
| `cdx --model sol` / `cdx --model sol61` / `cdx --model astra` | Ganti `model` dan `review_model` persisten di config ke `gpt-6.2-sol` / `gpt-6.1-sol` / `gpt-6.3-astra`. |
| `cdx exec "Jelaskan struktur proyek ini"` | Teruskan tugas non-interaktif ke `codex exec`. |
| `cdx doctor` | Periksa instalasi tanpa mengubah file; exit code 1 jika ada `[PERIKSA]`. |
| `cdx config` | Lihat lokasi runtime, config, akun, home Codex cdx, dan binary Codex. |
| `cdx config --open` | Setelah konfirmasi, buka config dengan aplikasi default sistem. |
| `cdx version` | Tampilkan versi wrapper, platform, Node, runtime, lalu versi Codex. |
| `cdx help` / `cdx --help` | Bantuan wrapper. |
| `cdx -- --help` | Bantuan Codex asli. `cdx --version` juga diteruskan ke Codex asli. |
| `cdx setup` / `cdx init` | Jalankan ulang wizard pemasangan/perbaikan. |

Letakkan flag cdx **sebelum** command/argumen Codex. Bentuk `--flag nilai` dan `--flag=nilai` didukung; urutan flag bebas:

```sh
cdx --account kerja --effort=high history --last
```

Setelah argumen pertama yang bukan flag cdx, argumen berikutnya diteruskan ke Codex. Pemisah `--` menghentikan pengenalan command/flag wrapper. `--effort` ditujukan untuk menjalankan Codex, bukan command pengelolaan seperti `login` atau `doctor`. `--account` tidak dipakai dengan `setup`, `login`, `use`, `remove`, `update`, atau `uninstall`.

`--model` berbeda dari `--effort`: ini bukan pilihan sementara atau ganti model di dalam Codex interaktif, melainkan menulis ulang `model` dan `review_model` top-level di `.cdx/home/config.toml`. `sol` berarti `gpt-6.2-sol`, `sol61` berarti `gpt-6.1-sol`, `astra` berarti `gpt-6.3-astra`; nilai lain ditolak.

```sh
cdx --model sol
cdx --model=astra exec "cek bug ini"
cdx --account kerja --effort high --model sol history --last
```

Tanpa argumen Codex sesudahnya, `cdx --model sol` hanya mengganti config, melaporkan model baru, lalu keluar tanpa membuka Codex. Dengan argumen seperti `exec` atau `history`, config diganti dulu lalu perintah itu dijalankan. `--model` tidak boleh digabung dengan command pengelolaan seperti `setup`, `doctor`, atau `update`. Sesi Codex yang sedang jalan tidak berubah; model baru berlaku untuk proses berikutnya.

### Akun dan dua terminal

Untuk menambah key kedua tanpa mengubah key pertama:

```sh
cdx login kerja
```

Masukkan key pada prompt tersembunyi, lalu Enter. Jika nama tersebut sudah terdaftar, **sebelum meminta key** muncul `Akun sudah ada. Ganti key akun ini? [y/N]:`. Pilih Enter/`N` untuk membatalkan; pilih `y` lalu Enter hanya jika ingin mengganti key.

Setelah key tersimpan, **jika sudah ada akun aktif**, muncul `Jadikan akun ini aktif? [y/N]:`. Enter/`N` mempertahankan akun aktif sebelumnya; `y` lalu Enter menggantinya. Jika belum ada akun aktif, akun yang baru disimpan langsung aktif tanpa pertanyaan itu.

Gunakan dua command berikut di **dua terminal berbeda**, masing-masing dari folder proyek yang diinginkan:

```sh
# Terminal 1
cdx --account sailox
```

```sh
# Terminal 2
cdx --account kerja --effort high
```

`--account` tidak mengubah pilihan akun aktif global. `cdx use` mengubah default proses baru, tanpa mengganti key pada sesi yang sudah berjalan. Semua akun tetap **berbagi config dan sesi** di `.cdx/home`; nama akun bukan pemisah proyek atau riwayat. Variabel `CDX_ACCOUNT` juga bisa memilih akun per terminal; flag `--account` lebih diutamakan. Kosongkan variabel itu sebelum menjalankan command pengelolaan akun/instalasi.

## Jika ada masalah

| Gejala | Langkah pertama |
| --- | --- |
| `cdx` tidak dikenali | Tutup/buka terminal baru. Dari folder clone/hasil ekstrak, ulangi `.\cdx.cmd setup` (PowerShell) atau `./cdx setup` (Linux/macOS), lalu jawab **`y` dan Enter** pada pertanyaan PATH. |
| Node belum ada/versi lama | Pasang Node.js >=20, termasuk npm bila diperlukan, lalu buka terminal baru. |
| Codex belum ditemukan / tadi hanya menekan Enter saat diminta memasang | Ulangi setup dari folder clone/hasil ekstrak dan jawab **`y` dan Enter** pada `Pasang Codex melalui npm sekarang? [y/N]:`. |
| Salah Enter pada konfirmasi PATH | Ulangi setup dan jawab **`y` dan Enter** pada pertanyaan PATH. Di Windows, setujui adopsi runtime agar setup berlanjut. |
| Config sudah ada saat mengulang setup | Pilih Enter/`N` untuk mempertahankannya. Pilih `y` hanya jika ingin template baru beserta cadangan. |
| Key tidak terlihat saat diketik/ditempel | Normal: input disembunyikan. Masukkan key sendiri lalu tekan Enter. |
| Doctor masih `[PERIKSA]` / gagal | Baca petunjuk per baris. Jika soal PATH, coba terminal baru. Lihat [penjelasan doctor](docs/troubleshooting.md#doctor-dan-koneksi-api). |
| Riwayat kosong | Pastikan sudah membuat sesi lewat cdx, coba dari folder proyek yang sama, atau jalankan `cdx history --all`. |
| Terminal non-interaktif / pipe ditolak | Jalankan setup/login di terminal interaktif biasa, tanpa pipe atau pengalihan input/output. Jangan berikan key lewat argumen. |
| PowerShell memblokir `.ps1` | Panggil `cdx.cmd` secara eksplisit; tidak perlu mengubah execution policy global. |

Mengulang setup dapat memperbarui app/launcher. Akun yang sudah tersimpan tidak diminta ulang, dan config yang sudah ada dipertahankan bila kamu menolak penggantian. Penyalinan data lama di Linux tetap opsional. Petunjuk lebih lengkap, termasuk model ditolak, izin file, dan keterbatasan Windows, ada di [pemecahan masalah](docs/troubleshooting.md).

## Pemasangan manual

Wizard adalah jalur yang disarankan untuk memulai. Mode `setup --manual` menyalin app/launcher, menyiapkan folder/state, dan membuat config default bila belum ada. Kamu tetap perlu menyediakan Codex, mengatur PATH, dan menjalankan `login` sendiri. Mode ini tidak menawarkan pemasangan Codex, migrasi, pemilihan model/effort, atau pemeriksaan doctor otomatis.

Ikuti manual sesuai sistem: [Windows](docs/manual-windows.md), [Linux](docs/manual-linux.md), atau [macOS](docs/manual-macos.md). Manual POSIX memuat langkah PATH lanjutan berbasis Node; kamu bisa memakai launcher dengan path lengkap jika belum ingin mengatur PATH.

## Data, keamanan, dan perawatan

Lokasi default (di Windows, ganti `~/.cdx` dengan `%USERPROFILE%\.cdx`):

```text
~/.cdx/
  app/                 # salinan aplikasi untuk dijalankan
  bin/                 # launcher cdx
  home/                # config.toml dan data/sesi Codex
  accounts/            # satu file key lokal per nama akun
  active-account       # nama akun default
  state.json           # versi, lokasi sumber setup, dan catatan PATH
```

Key disimpan dalam file lokal di `accounts/`, **bukan dienkripsi**. cdx membatasi izin file menjadi `0600` pada POSIX dan mencoba membatasi ACL Windows ke pengguna saat ini. Jika pembatasan ACL gagal, ikuti peringatan dan periksa Properties > Security. Doctor tidak membuktikan ACL Windows efektif.

Saat membuka Codex, cdx memuat key akun terpilih ke environment proses Codex. Daftar akun tidak menampilkan key. Jangan bagikan folder akun, file `.env`, atau cadangan runtime. Sesi dapat berisi kode dan percakapan pribadi; periksa sebelum membagikan. Untuk mengganti key, gunakan `cdx login nama` dan setujui penggantian, tanpa mengedit file akun sendiri.

| Perintah | Yang dilakukan |
| --- | --- |
| `cdx update` | Untuk jalur Git: memeriksa clone sumber yang dicatat saat setup; clone harus ada dan bersih. Setelah konfirmasi, menjalankan `git pull --ff-only` lalu menyalin app. Config, akun, sesi, dan launcher dipertahankan. Instalasi ZIP/arsip ditolak dengan petunjuk download release baru dan setup ulang. |
| `cdx remove kerja` | Meminta konfirmasi menghapus satu akun lokal. Akun aktif memerlukan pengganti terdaftar; akun aktif terakhir dipertahankan. |
| `cdx uninstall` | Meminta konfirmasi melepas app/bin/PATH. Akun, config, sesi, dan state disimpan secara default. |

`cdx update` tidak memperbarui Codex CLI. Codex yang dipasang melalui npm dikelola terpisah; gunakan `npm install -g @openai/codex` bila ingin memperbaruinya. Update cdx tidak melakukan reset atau stash untuk mengatasi clone yang kotor.

Saat uninstall, untuk **menyimpan data**, setujui pelepasan app/bin/PATH dengan `y` lalu Enter, kemudian tekan Enter atau jawab `N` pada `Hapus JUGA seluruh akun, config, dan sesi runtime ini? [y/N]:`. Jika memilih penghapusan data, kamu juga harus mengetik persis `HAPUS DATA`; teks yang berbeda membatalkan seluruh uninstall. Uninstall cdx tidak menghapus clone sumber atau instalasi Codex global. Buka terminal baru setelah selesai.

## Dukungan platform dan pengujian

Windows, Linux, dan macOS memiliki launcher dan implementasi setup. CI GitHub Actions untuk ketiga OS pada Node 20 dan 24 sudah lulus. Itu belum sama dengan pengujian langsung pada perangkat Windows/macOS asli atau koneksi API Xingchi sungguhan.

Untuk memeriksa perubahan lokal:

```sh
node --test
node scripts/secret-scan.mjs
```

Tes memakai home/runtime sementara, key sintetis, Codex palsu, serta repo Git sementara untuk pengujian update tanpa jaringan. Tes ini tidak membuktikan koneksi API Xingchi atau fitur Codex pada semua platform. [LICENSE](LICENSE) memuat ketentuan lisensi proyek.
