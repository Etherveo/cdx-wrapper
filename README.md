# cdx-wrapper

`cdx` menjalankan **Codex CLI asli** memakai API Xingchi. Tampilan percakapan, pemilihan riwayat, dan fitur untuk bekerja dengan kode berasal dari Codex CLI. Siapkan API key Xingchi milikmu sendiri.

Di cdx, **akun** adalah nama lokal untuk sebuah key, misalnya `sailox` atau `kerja`. `cdx daftar` menyimpan key di perangkatmu sehingga kamu bisa memilih akun tanpa mengetik ulang key setiap kali membuka Codex. `cdx login` tetap tersedia sebagai alias.

**Untuk mengganti akun global, gunakan `cdx use --global nama`.** Sekarang `cdx use nama` memasang pin yang mengaitkan akun dengan folder kerja dan subfoldernya. Untuk satu sesi saja, jalankan `cdx --session nama`. Urutan prioritasnya **session > pin path terpanjang > global**. Lihat [contoh pemilihan akun](#akun-dan-dua-terminal) dan [migrasi daemon lama](#4-migrasi-daemon-lama).

Setup menyimpan aplikasi, key, config, dan sesi di `~/.cdx` pada Linux/macOS atau `%USERPROFILE%\.cdx` pada Windows. Codex yang dibuka lewat cdx memakai home terpisah, yaitu `.cdx/home`. Pada instalasi baru, config dan sesi Codex utama di `~/.codex` tidak diubah. Di Linux, wizard dapat menawarkan **penyalinan** data lama; kamu boleh menolaknya.

Folder hasil **clone repo** atau **ekstrak release** adalah sumber setup. Hasil **setup** adalah salinan aplikasi di `.cdx/app` dan launcher di `.cdx/bin`. Setelah PATH siap, kamu bisa menjalankan `cdx` dari folder proyek mana pun. Simpan clone jika ingin memakai `cdx update` nanti; instalasi ZIP/arsip diperbarui dengan download release baru dan setup ulang.

## Sebelum mulai

Siapkan:

- **Git** hanya jika memilih clone repo dan `cdx update`. Jalur download release di bawah tidak memerlukan Git.
- **Node.js versi 20 atau lebih baru**. Sertakan **npm** jika wizard perlu memasang Codex CLI. cdx tidak memasang Node.js.
- **Codex CLI dengan dukungan `--no-daemon`**. Periksa `codex --help` jika memakai instalasi lama.
- **Terminal interaktif**: PowerShell pada Windows, atau terminal bash/zsh/fish pada Linux/macOS.
- **API key Xingchi** yang siap dimasukkan saat diminta. Jangan tempelkan key ke chat, repo, argumen command, atau file contoh.
- Koneksi internet untuk clone/download release, pemasangan Codex melalui npm bila diperlukan, dan penggunaan API.

Periksa `node --version` dan `npm --version`, serta `git --version` jika memilih clone. Jika alat yang diperlukan belum dikenali, pasang lalu buka terminal baru sebelum melanjutkan. cdx sendiri tidak memerlukan `npm install` di folder sumber atau langkah build.

## Mulai setup

Pilih jalur tanpa Git di bawah atau blok clone sesuai sistemmu. Blok clone melakukan clone, masuk ke folder clone, lalu membuka wizard. Jika repo sudah di-clone, masuk ke folder itu dan jalankan baris setup saja.

### Tanpa Git: download release

1. Buka [GitHub Releases](https://github.com/Etherveo/cdx-wrapper/releases). Pilih rilis yang catatannya mencantumkan pin path, `--no-daemon`, dan `--effort ultra`. Unduh `cdx-wrapper-v<versi>.zip` untuk Windows atau `cdx-wrapper-v<versi>.tar.gz` untuk Linux/macOS.
2. Ekstrak arsip lalu buka terminal di folder `cdx-wrapper-<versi>` yang berisi `cdx`, `cdx.cmd`, `src/`, dan `README.md`.
3. Jalankan setup sesuai sistem operasi.

| Sistem | Command dari folder hasil ekstrak |
| --- | --- |
| Windows (PowerShell) | `.\cdx.cmd setup` |
| Linux | `./cdx setup` |
| macOS | `./cdx setup` |

**Arsip lama v0.1.0** masih memakai nama `cdx-warping-v0.1.0.*` dan folder `cdx-warping-0.1.0`. Arsip tersebut mendahului perubahan akun dan daemon ini. Jika fitur yang dibutuhkan belum tersedia dalam rilis, gunakan jalur clone dari revisi yang memuat perubahan tersebut. Periksa `cdx help` untuk melihat opsi instalasimu.

ZIP juga bisa dipakai di Linux/macOS. Beberapa aplikasi pengekstrak ZIP tidak mempertahankan izin executable; jika `./cdx setup` ditolak dengan `Permission denied`, jalankan `chmod +x ./cdx` lalu ulangi. Asset tar.gz mempertahankan izin executable launcher `cdx`.

Lanjutkan ke [cara menjawab wizard](#menjawab-wizard-langkah-demi-langkah). **Instalasi ZIP/arsip tidak bisa update otomatis.** Untuk memperbarui, download release baru, ekstrak ke folder baru, lalu jalankan setup dari sana. Gunakan runtime yang sama agar akun, pin, dan sesi tetap tersedia. Di Windows, setujui adopsi instalasi dengan **`y` lalu Enter** agar setup berlanjut.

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

Ketik `y` lalu Enter jika ingin melanjutkan menggunakan runtime tersebut, termasuk saat mengulang setup. Wizard memperbarui app dan launcher serta memakai data di tempat. Enter saja atau `N` **membatalkan setup** pada langkah ini.

**Linux:** pertanyaan berikut dapat muncul secara terpisah:

| Prompt persis | Kapan muncul | Jawaban dan hasil |
| --- | --- | --- |
| `Salin akun dan pemilih aktif dari wrapper Linux lama? [y/N]:` | Ada folder `~/.config/codex/accounts` | `y` menyalin akun dan memakai pilihan lama sebagai akun global bila tersedia dan tujuan masih kosong. Enter/`N` melewati penyalinan. |
| `Salin config Codex lama bila tujuan masih kosong? [y/N]:` | Ada `~/.codex/config.toml` | `y` menyalin config bila tujuan belum ada. Enter/`N` melewati penyalinan. |
| `Salin juga sesi lama? Ukurannya dapat besar. [y/N]:` | Salah satu sumber akun/config di atas terdeteksi dan ada `~/.codex/sessions` | `y` menyalin sesi yang belum ada di tujuan. Enter/`N` melewati penyalinan. Pertanyaan ini bisa muncul walau kamu menolak penyalinan akun/config. |

Jika ingin mulai dengan config Xingchi baru dan tidak membutuhkan data lama, pilih **Enter atau `N`** pada pertanyaan Linux tersebut. Jika memang ingin membawa data lama, pilih `y` hanya untuk bagian yang diperlukan. File sumber tidak dihapus dan tujuan yang sudah ada dilewati. Config hasil salinan belum tentu sesuai Xingchi; periksa sebelum memakainya.

Pada macOS, wizard tidak menawarkan migrasi Linux atau adopsi Windows.

### 4. Migrasi daemon lama

Daemon app-server yang dipakai bersama dalam satu `CODEX_HOME` dapat mempertahankan key proses pertama. Agar setiap sesi memakai akun yang dipilih saat dijalankan, cdx menambahkan `--no-daemon` untuk tiga bentuk berikut.

| Perintah cdx | Perintah yang dijalankan |
| --- | --- |
| `cdx` | `codex --no-daemon` |
| `cdx resume --last` | `codex --no-daemon resume --last` |
| `cdx history --all` | `codex --no-daemon resume --all` |

Wrapper tidak menambahkan flag ini pada `exec`, `app-server`, `features`, atau perintah pengelolaan cdx.

Setup dan update menetapkan `daemon_auto_start = false` di tabel `[features]` pada `~/.cdx/home/config.toml`. Sebelum mengubah config lama, cdx membuat `config.toml.backup-<waktu>` di folder yang sama. cdx menambahkan tabel bila perlu atau mengubah nilai `true` di baris yang sudah ada. Pengaturan lain tetap utuh. Jika nilainya sudah `false`, cdx tidak menulis ulang file atau membuat cadangan baru. Lihat [penanganan format config lain](docs/troubleshooting.md#migrasi-daemon-dan-config).

Pada runtime lama, setelah Codex tersedia, setup interaktif atau update menawarkan penghentian daemon **satu kali**. Konfirmasi ini terpisah dari persetujuan update atau adopsi Windows.

- **Enter atau `N`** membiarkan daemon lama berjalan. Sesi baru tetap memakai `--no-daemon`.
- **`y`** menjalankan `codex app-server daemon stop` dengan `CODEX_HOME` milik runtime ini. **Turn aktif di terminal lain yang memakai daemon itu akan putus.** Tunggu sampai semua pekerjaan selesai sebelum menyetujui.

cdx mencatat di `state.json` bahwa tawaran sudah diberikan. `cdx setup --manual` menunda tawaran sampai setup interaktif atau update berikutnya.

Jika `cdx update` masih dijalankan oleh versi lama yang hanya menyalin app, jalankan `cdx setup` sekali setelah update untuk menerapkan perubahan config dan melihat tawaran ini. Instalasi baru langsung memakai template dengan pengaturan daemon tersebut.

### 5. Pilih model dan effort

**Hanya ketika belum ada config**, wizard menanyakan model lalu effort.

```text
Model [gpt-6.2-sol]:
Effort [medium] (minimal/low/medium/high/xhigh/max/ultra):
```

Untuk mulai dengan default template, **tekan Enter pada masing-masing pertanyaan**: model `gpt-6.2-sol` dan effort `medium`. Effort mengatur tingkat penalaran yang diminta ke model. Jika sudah tahu model atau effort yang ingin dipakai, ketik nilainya lalu Enter. Model juga dipakai untuk `review_model` dalam config.

Pilihan effort yang diterima cdx adalah `minimal`, `low`, `medium`, `high`, `xhigh`, `max`, dan `ultra`. Dukungan bergantung pada versi Codex dan model Xingchi. Jika Codex menolak effort yang dipilih, cdx tidak menurunkannya secara otomatis.

### 6. Buat akun pertama dan masukkan key

**Hanya jika belum ada akun tersimpan**, muncul:

```text
Nama akun (contoh: sailox):
API key Xingchi (input tersembunyi):
```

Gunakan nama tanpa spasi seperti `sailox` atau `kerja-2`. Panjangnya 1–64 karakter, diawali huruf ASCII atau angka. Karakter berikutnya boleh berupa huruf ASCII, angka, titik, `_`, atau `-`. Hindari titik di akhir dan nama perangkat Windows seperti `CON`. Saat memilih akun, gunakan huruf besar dan kecil yang sama seperti saat mendaftar.

Pada prompt key, **ketik atau tempel API key Xingchi milikmu, lalu Enter**. Karakter maupun tanda bintang **tidak muncul di layar; itu normal**. Masukkan key satu baris tanpa spasi atau kutip. Jangan mengetik teks contoh sebagai key.

Pada instalasi baru, akun pertama otomatis menjadi akun global dan muncul pesan `Akun tersimpan.`. Jika sudah ada akun, wizard melewati pendaftaran. Untuk menambah atau mengganti key nanti, gunakan `cdx daftar` seperti dijelaskan di bagian [akun dan dua terminal](#akun-dan-dua-terminal).

### 7. Pilih akun global bila belum ditetapkan

Jika sudah ada akun tersimpan tetapi akun global belum ditetapkan, wizard meminta nama akun.

```text
Pilih nama akun global (lihat akun yang sudah diadopsi):
```

Ketik **nama akun yang sudah tersimpan**, misalnya `sailox`, lalu Enter. Tidak ada default; Enter kosong tidak memilih akun. Penulisan nama harus sama dengan akun yang tersedia. Jika belum tahu namanya, batalkan dengan Ctrl+C, jalankan `./cdx list` (Linux/macOS) atau `.\cdx.cmd list` (PowerShell) dari folder clone/hasil ekstrak, lalu ulangi setup.

Langkah ini dilewati jika akun global sudah ditetapkan.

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

Doctor memeriksa antara lain Node, binary Codex, PATH terminal, folder runtime, config, akun global, pin path, dan izin file akun. `[PERIKSA] PATH terminal memuat bin cdx` dapat muncul karena terminal saat ini belum membaca PATH baru. Periksa ulang setelah membuka terminal baru.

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
Effort [medium] (minimal/low/medium/high/xhigh/max/ultra): <tekan Enter>
Nama akun (contoh: sailox): sailox
API key Xingchi (input tersembunyi): <tempel key sendiri; input tidak terlihat; tekan Enter>
Akun tersimpan.
Tambahkan folder bin cdx ke PATH pengguna? [y/N]: y
<checklist doctor; baca baris [OK] dan [PERIKSA] yang muncul>
Setup selesai. Buka terminal baru, lalu jalankan cdx. Jika checklist belum lulus, ikuti petunjuk perbaikannya.
```

Jika Codex sudah terpasang, pertanyaan pemasangan tidak muncul. Pertanyaan adopsi, migrasi, dan pemilihan akun global mengikuti kondisi pada langkah di atas.

## Mulai memakai Codex

Dari terminal baru, jalankan:

```sh
cdx doctor
```

Jika pemeriksaan sudah beres, masuk ke folder proyek yang ingin dikerjakan lalu jalankan:

```sh
cdx
```

Ini membuka sesi interaktif baru dengan akun yang ditampilkan `cdx current` di folder tersebut. UI dan fitur yang tersedia mengikuti versi Codex yang terpasang.

Untuk melihat dan melanjutkan percakapan sebelumnya:

```sh
cdx history
cdx history --all
cdx history --last
```

`cdx history` dan `cdx resume` membuka pemilih sesi Codex melalui `codex --no-daemon resume`. Secara default, riwayat difilter menurut folder kerja saat ini. `--all` menampilkan sesi dari folder lain dan `--last` melanjutkan sesi terakhir yang sesuai filter tanpa picker. Detail opsi mengikuti [referensi CLI Codex](https://developers.openai.com/codex/cli/reference/#codex-resume).

Pada instalasi baru, riwayat cdx kosong sampai kamu membuat sesi. Sesi Codex utama tidak otomatis muncul karena cdx memakai home terpisah.

## Perintah sehari-hari

| Perintah | Kegunaan |
| --- | --- |
| `cdx` | Buka sesi baru dengan akun yang dipilih untuk folder dan proses ini. |
| `cdx resume` / `cdx history` | Pilih dan lanjutkan sesi lama dengan `--no-daemon`. Opsi `--all` dan `--last` berlaku pada keduanya. |
| `cdx daftar [nama]` | Simpan key lewat input tersembunyi. `cdx login [nama]` tetap tersedia sebagai alias. |
| `cdx list` | Lihat nama akun tanpa key; `*` menandai akun yang dipilih. |
| `cdx use kerja` | Pin `kerja` untuk folder saat ini dan subfoldernya. |
| `cdx use --unset` | Lepas pin di folder saat ini saja. |
| `cdx use --global sailox` | Jadikan `sailox` akun global. Pin tetap berlaku. |
| `cdx current` | Tampilkan nama akun yang akan dipakai. |
| `cdx --session kerja` | Buka Codex dengan akun `kerja` hanya untuk proses ini. `--account` adalah alias usang. |
| `cdx --effort ultra` | Teruskan `-c 'model_reasoning_effort="ultra"'` ke Codex hanya untuk proses ini. |
| `cdx --model sol` / `cdx --model sol61` / `cdx --model astra` | Ganti `model` dan `review_model` persisten di config ke `gpt-6.2-sol` / `gpt-6.1-sol` / `gpt-6.3-astra`. |
| `cdx exec "Jelaskan struktur proyek ini"` | Teruskan tugas non-interaktif ke `codex exec`. |
| `cdx doctor` | Periksa instalasi tanpa mengubah file; exit code 1 jika ada `[PERIKSA]`. |
| `cdx config` | Lihat lokasi runtime, config, akun, home Codex cdx, dan binary Codex. |
| `cdx config --open` | Setelah konfirmasi, buka config dengan aplikasi default sistem. |
| `cdx version` | Tampilkan versi wrapper, platform, Node, runtime, lalu versi Codex. |
| `cdx help` / `cdx --help` | Bantuan wrapper. |
| `cdx -- --help` | Bantuan Codex asli. `cdx --version` juga diteruskan ke Codex asli. |
| `cdx setup` / `cdx init` | Jalankan ulang wizard pemasangan/perbaikan. |

### Posisi flag dan lama berlakunya

Wrapper hanya membaca `--session`, `--account`, `--effort`, dan `--model` **di depan, sebelum argumen Codex pertama**. Urutan flag bebas. Bentuk `--flag nilai` dan `--flag=nilai` sama-sama didukung.

```sh
cdx --session kerja --effort=ultra history --last
cdx --effort ultra exec "Jelaskan struktur proyek ini"
```

Pada contoh pertama, cdx memilih akun `kerja` dan menjalankan `codex --no-daemon -c 'model_reasoning_effort="ultra"' resume --last`. Pada contoh kedua, `exec` menerima pengaturan effort yang sama tanpa `--no-daemon`. Keduanya membiarkan effort di config tetap utuh.

Pada `cdx exec --session kerja`, Codex menerima `--session kerja` sebagai argumen `exec`. Untuk memilih akun, letakkan `--session kerja` sebelum `exec`. Pemisah `--` menghentikan pengenalan perintah dan flag wrapper. Misalnya, `cdx -- --help` membuka bantuan Codex.

Gunakan `--effort` dan `--model` hanya di luar perintah pengelolaan. Saat mengelola akun atau instalasi (`setup`, `init`, `daftar`, `login`, `use`, `remove`, `update`, `uninstall`), jangan sertakan `--session` atau `--account` dan kosongkan `CDX_ACCOUNT`.

`--model` memperbarui `model` dan `review_model` di bagian teratas `.cdx/home/config.toml`. Pilihan ini **persisten untuk semua akun**. `sol` berarti `gpt-6.2-sol`, `sol61` berarti `gpt-6.1-sol`, dan `astra` berarti `gpt-6.3-astra`.

```sh
cdx --model sol
cdx --model=astra exec "cek bug ini"
cdx --session kerja --effort high --model sol history --last
```

Tanpa argumen Codex sesudahnya, `cdx --model sol` memperbarui dua pengaturan tersebut, melaporkan model baru, lalu keluar. Dengan argumen seperti `exec` atau `history`, cdx menyimpan model dulu lalu menjalankan perintah. Sesi yang sedang berjalan tetap memakai model sebelumnya.

### Akun dan dua terminal

Untuk menambah akun kedua, pilih nama tanpa spasi seperti `kerja` atau `kerja-2`. `cdx daftar` tanpa nama akan menanyakannya. `cdx login` tetap menjalankan pendaftaran yang sama.

```sh
cdx daftar kerja
```

Masukkan key pada prompt tersembunyi, lalu Enter. Jika nama tersebut sudah terdaftar, **sebelum meminta key** muncul `Akun sudah ada. Ganti key akun ini? [y/N]:`. Pilih Enter/`N` untuk membatalkan; pilih `y` lalu Enter hanya jika ingin mengganti key.

Jika sudah ada akun global, setelah penyimpanan muncul `Jadikan akun ini akun global? [y/N]:`. Enter/`N` mempertahankan pilihan sebelumnya. Akun pertama otomatis menjadi akun global.

**Prioritas akun dari yang tertinggi adalah session > pin path > global.**

1. **Session** berlaku untuk proses itu saja. Flag `--session` (alias usang `--account`) mengalahkan variabel `CDX_ACCOUNT`, yang juga memilih akun per proses.
2. **Pin path** mengikuti folder tempat kamu menjalankan cdx. Pin folder terdekat menang. Misalnya, pin `kerja` di `proyek` berlaku di `proyek/src`. Jika kamu memasang pin `sailox` di `proyek/src`, pin itu juga berlaku di `proyek/src/lib`. Jalankan `cdx use --unset` di `proyek/src` untuk kembali mewarisi `kerja`. Folder `proyek-lain` tidak mewarisi pin `proyek`.
3. **Global** dipakai jika tidak ada pilihan sesi atau pin yang cocok. `cdx use --global sailox` mempertahankan semua pin dan menyebut jumlah pin yang memakai akun berbeda jika ada.

Semua bentuk `cdx use` selesai tanpa membuka sesi. Periksa akun yang akan dipakai di folder saat ini dengan `cdx current` atau tanda `*` di `cdx list`. Contoh ini mengasumsikan akun `sailox` dan `kerja` sudah terdaftar serta `CDX_ACCOUNT` kosong. Jalankan dari folder proyek.

```sh
cdx use --global sailox
cdx use kerja
cdx current
cdx --session sailox history --last
cdx current
```

Kedua `cdx current` menampilkan `kerja`. Hanya proses yang melanjutkan sesi terakhir memakai `sailox`. Untuk menjalankan dua akun sekaligus, buka dua terminal.

```sh
# Terminal 1
cdx --session sailox
```

```sh
# Terminal 2
cdx --session kerja --effort high
```

Perubahan pilihan akun berlaku untuk proses baru. Semua akun tetap **berbagi config dan riwayat** di `.cdx/home`. Saat melanjutkan riwayat, cdx memilih akun berdasarkan opsi sesi dan folder tempat perintah dijalankan. Jika perlu akun tertentu untuk sesi dari folder lain, gunakan `cdx --session kerja history --all`.

Pin disimpan di luar folder proyek, dalam `~/.cdx/path-accounts.json` atau `%USERPROFILE%\.cdx\path-accounts.json` pada Windows. Setiap entri memetakan path absolut yang sudah dinormalisasi ke nama akun. Di Windows, `C:\Proyek` dan `c:\proyek` cocok dengan pin yang sama. Di Linux dan macOS, cdx membedakan huruf besar dan kecil pada path. Jika folder dipindah, pasang pin di lokasi baru.

## Jika ada masalah

| Gejala | Langkah pertama |
| --- | --- |
| `cdx` tidak dikenali | Tutup/buka terminal baru. Dari folder clone/hasil ekstrak, ulangi `.\cdx.cmd setup` (PowerShell) atau `./cdx setup` (Linux/macOS), lalu jawab **`y` dan Enter** pada pertanyaan PATH. |
| Node belum ada/versi lama | Pasang Node.js >=20, termasuk npm bila diperlukan, lalu buka terminal baru. |
| Codex belum ditemukan / tadi hanya menekan Enter saat diminta memasang | Ulangi setup dari folder clone/hasil ekstrak dan jawab **`y` dan Enter** pada `Pasang Codex melalui npm sekarang? [y/N]:`. |
| Salah Enter pada konfirmasi PATH | Ulangi setup dan jawab **`y` dan Enter** pada pertanyaan PATH. Di Windows, setujui adopsi runtime agar setup berlanjut. |
| Config sudah ada saat mengulang setup | cdx hanya menyesuaikan pengaturan daemon dan mencadangkan file sebelum mengubahnya. |
| Akun berbeda dari yang diharapkan atau `path-accounts.json` bermasalah | Periksa [pilihan sesi, pin, dan akun global](docs/troubleshooting.md#akun-yang-dipakai-dan-pin-path). Jika file pin diperlukan tetapi tidak bisa dibaca, cdx berhenti tanpa beralih ke akun global. |
| Key tidak terlihat saat diketik/ditempel | Normal: input disembunyikan. Masukkan key sendiri lalu tekan Enter. |
| Doctor masih `[PERIKSA]` / gagal | Baca petunjuk per baris. Jika soal PATH, coba terminal baru. Lihat [penjelasan doctor](docs/troubleshooting.md#doctor-dan-koneksi-api). |
| Riwayat kosong | Pastikan sudah membuat sesi lewat cdx, coba dari folder proyek yang sama, atau jalankan `cdx history --all`. |
| Terminal non-interaktif / pipe ditolak | Jalankan `cdx setup` atau `cdx daftar` di terminal interaktif biasa, tanpa pipe atau pengalihan input/output. Jangan berikan key lewat argumen. |
| PowerShell memblokir `.ps1` | Panggil `cdx.cmd` secara eksplisit; tidak perlu mengubah execution policy global. |

Mengulang setup memperbarui app dan launcher. Akun yang sudah tersimpan tidak diminta ulang. Penyalinan data lama di Linux tetap opsional. Petunjuk lebih lengkap, termasuk model ditolak, izin file, dan keterbatasan Windows, ada di [pemecahan masalah](docs/troubleshooting.md).

## Pemasangan manual

Mode `setup --manual` menyalin app dan launcher, menyiapkan folder dan state, lalu membuat config default bila belum ada. Config lama mendapatkan perubahan daemon dan backup yang sama. Mode manual menunda tawaran stop daemon sampai setup interaktif atau update berikutnya. Kamu perlu menyediakan Codex, mengatur PATH, menjalankan `cdx daftar`, dan memeriksa `cdx doctor` sendiri.

Ikuti manual sesuai sistem: [Windows](docs/manual-windows.md), [Linux](docs/manual-linux.md), atau [macOS](docs/manual-macos.md). Manual POSIX memuat langkah PATH lanjutan berbasis Node; kamu bisa memakai launcher dengan path lengkap jika belum ingin mengatur PATH.

## Data, keamanan, dan perawatan

Lokasi default adalah `~/.cdx` atau `%USERPROFILE%\.cdx` pada Windows. Jika kamu memakai `CDX_ROOT`, seluruh struktur berikut berada di runtime tersebut. Gunakan `cdx config` untuk memeriksa lokasinya.

```text
~/.cdx/
  app/                 # salinan aplikasi untuk dijalankan
  bin/                 # launcher cdx
  home/                # config.toml dan data/sesi Codex
  accounts/            # satu file key lokal per nama akun
  active-account       # nama akun global
  path-accounts.json   # pin folder ke nama akun, dibuat saat pertama kali memasang pin
  state.json           # versi, sumber setup, catatan PATH, dan status migrasi daemon
```

Key disimpan dalam file lokal di `accounts/`, **bukan dienkripsi**. cdx membatasi izin file menjadi `0600` pada POSIX dan mencoba membatasi ACL Windows ke pengguna saat ini. Jika pembatasan ACL gagal, ikuti peringatan dan periksa Properties > Security. Doctor tidak membuktikan ACL Windows efektif.

Saat membuka Codex, cdx memuat key akun terpilih ke environment proses Codex. Daftar akun tidak menampilkan key. Jangan bagikan folder akun, file `.env`, atau cadangan runtime. Sesi dapat berisi kode dan percakapan pribadi. Untuk mengganti key, gunakan `cdx daftar nama` dan setujui penggantian.

| Perintah | Yang dilakukan |
| --- | --- |
| `cdx update` | Memeriksa clone Git yang tercatat dan bersih. Setelah konfirmasi, menjalankan `git pull --ff-only`, menyalin app, lalu memeriksa [pengaturan daemon](#4-migrasi-daemon-lama). Akun, pin, sesi, dan launcher tetap utuh. |
| `cdx remove kerja` | Meminta konfirmasi menghapus satu akun lokal. Akun global memerlukan pengganti terdaftar. Lepas atau ganti pin yang merujuk akun tersebut agar foldernya tetap bisa dipakai. |
| `cdx uninstall` | Meminta konfirmasi melepas app/bin/PATH. Akun, pin, config, sesi, dan state disimpan secara default. |

`cdx update` tidak memperbarui Codex CLI. Codex yang dipasang melalui npm dikelola terpisah; gunakan `npm install -g @openai/codex` bila ingin memperbaruinya. Update cdx tidak melakukan reset atau stash untuk mengatasi clone yang kotor.

Saat uninstall, untuk **menyimpan data**, setujui pelepasan app/bin/PATH dengan `y` lalu Enter, kemudian tekan Enter atau jawab `N` pada `Hapus JUGA seluruh akun, pin, config, dan sesi runtime ini? [y/N]:`. Jika memilih penghapusan data, kamu juga harus mengetik persis `HAPUS DATA`; teks yang berbeda membatalkan seluruh uninstall. Uninstall cdx tidak menghapus clone sumber atau instalasi Codex global. Buka terminal baru setelah selesai.

## Dukungan platform dan pengujian

Windows, Linux, dan macOS memiliki launcher dan implementasi setup. GitHub Actions dikonfigurasi untuk menguji ketiga OS dengan Node 20 dan 24. Pengujian launcher Windows memerlukan Windows.

Untuk memeriksa perubahan lokal:

```sh
node --test
node scripts/secret-scan.mjs
```

Tes memakai home/runtime sementara, key sintetis, Codex palsu, serta repo Git sementara untuk pengujian update tanpa jaringan. Tes ini tidak membuktikan koneksi API Xingchi atau fitur Codex pada semua platform. [LICENSE](LICENSE) memuat ketentuan lisensi proyek.
