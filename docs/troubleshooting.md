# Pemecahan masalah

Mulai dengan `cdx doctor`, lalu `cdx config` untuk melihat lokasi instalasi. Doctor hanya membaca: tidak memasang aplikasi, memperbaiki file, atau memuat nilai key. Jika `cdx` belum dikenali, gunakan launcher dari folder clone/hasil ekstrak atau path lengkap seperti di bawah.

Jangan membagikan file akun, `.env`, cadangan runtime, atau sesi. Periksa juga config yang telah kamu edit sebelum membagikannya karena mungkin berisi rahasia tambahan.

## cdx tidak dikenali atau PATH belum terbaca

1. Tutup terminal dan buka terminal baru agar perubahan PATH terbaca.
2. Jika masih belum dikenali, masuk ke folder clone/hasil ekstrak dan ulangi setup dengan command sesuai OS.

Windows, PowerShell:

```powershell
.\cdx.cmd setup
```

Linux:

```sh
./cdx setup
```

macOS:

```sh
./cdx setup
```

Di Windows, jika ditanya `Adopsi instalasi ini dan perbarui app/launcher? [y/N]:`, jawab **`y` lalu Enter** agar setup berlanjut. Jika ditanya penggantian config, pilih **Enter atau `N`** untuk mempertahankannya. Pada `Tambahkan folder bin cdx ke PATH pengguna? [y/N]:`, jawab **`y` lalu Enter**. Buka terminal baru sesudahnya.

Sementara PATH belum siap, launcher hasil setup bisa dipanggil langsung dari folder mana pun.

Linux/macOS:

```sh
"$HOME/.cdx/bin/cdx" doctor
```

Windows, PowerShell:

```powershell
& "$env:USERPROFILE\.cdx\bin\cdx.cmd" doctor
```

Jika lokasi tersebut belum ada, gunakan launcher dari folder clone/hasil ekstrak untuk setup terlebih dahulu. Jika kamu memakai `CDX_ROOT`, sesuaikan path lengkap dengan runtime yang dipilih.

Pada POSIX, periksa shell yang tertulis di banner setup dan profile yang digunakan:

| Shell | File yang diubah |
| --- | --- |
| bash Linux | `~/.bashrc` |
| bash macOS | `~/.bash_profile` |
| zsh | `$ZDOTDIR/.zshrc`, atau `~/.zshrc` jika `ZDOTDIR` tidak diatur |
| fish | `$XDG_CONFIG_HOME/fish/config.fish`, atau `~/.config/fish/config.fish` |

Shell login/SSH kustom mungkin tidak membaca profile tersebut. Pastikan konfigurasi shell milikmu memuatnya; jangan menimpa isi profile lain. Jika banner menunjukkan `unknown`, penambahan PATH otomatis tidak didukung: gunakan path lengkap dahulu, lalu atur PATH sesuai shell yang kamu pakai. Alternatif pengaturan manual bash/zsh/fish ada di [manual Linux](manual-linux.md#4-pilih-cara-memanggil-cdx) dan [manual macOS](manual-macos.md#4-pilih-cara-memanggil-cdx).

Di Windows, gunakan `cdx.cmd doctor` jika PowerShell memilih `.ps1` yang diblokir execution policy. Tidak perlu mengubah kebijakan global.

## Node atau Codex belum tersedia

**Node tidak ditemukan atau terlalu lama:** pasang Node.js >=20, termasuk npm jika diperlukan, lalu buka terminal baru. Periksa `node --version` dan `npm --version`. cdx tidak memasang Node otomatis.

**Codex belum ditemukan:** pastikan `codex --version` bekerja. Jika saat wizard kamu hanya menekan Enter pada `Pasang Codex melalui npm sekarang? [y/N]:`, pemasangan dilewati. Ulangi setup dari folder clone/hasil ekstrak dan jawab **`y` lalu Enter** saat pertanyaan itu muncul. Alternatifnya, pasang Codex sendiri:

```sh
npm install -g @openai/codex
```

Jika pemasangan gagal, perbaiki npm/izin pemasangan terlebih dahulu lalu ulangi. Jika pemasangan berhasil tetapi Codex belum terlihat di PATH, buka terminal baru. `cdx config` menampilkan binary Codex yang ditemukan.

Jika `CDX_CODEX_BIN` diatur, pastikan nilainya menunjuk path absolut binary Codex asli yang masih ada, bukan launcher cdx. Override yang tidak valid tidak beralih otomatis ke binary lain di PATH. Hapus override yang keliru atau perbaiki lokasinya.

## Salah menekan Enter atau ingin mengulang setup

**Semua konfirmasi `[y/N]` memakai default tidak.** Enter saja atau `N` berarti menolak. Untuk setuju, ketik `y` lalu Enter. Ini juga berlaku untuk pemasangan Codex dan perubahan PATH.

Ulangi setup dengan launcher dari folder clone/hasil ekstrak seperti pada bagian PATH. Perhatikan:

- Setup dapat memperbarui app/launcher. Di Windows, adopsi runtime yang sudah ada perlu disetujui agar proses berlanjut.
- Akun yang sudah tersimpan tidak diminta ulang oleh wizard.
- Pilih **Enter/`N`** pada pertanyaan mengganti config jika hanya memperbaiki Codex atau PATH.
- Penyalinan data lama di Linux opsional; tolak jika tidak diperlukan. Data sumber tidak dihapus dan tujuan yang sudah ada dilewati.
- Jika kamu memilih template baru dengan `y`, config sebelumnya dicadangkan sebagai `config.toml.backup-<waktu>` di folder yang sama, kemudian model dan effort ditanyakan lagi.

Jika config belum ada, setup akan membuatnya. Mode `setup --manual` hanya membuat config default jika belum ada dan tidak menyediakan pertanyaan model/effort atau langkah perbaikan otomatis. Untuk alur lengkap, gunakan `setup` tanpa `--manual`.

## Akun, key, dan terminal interaktif

**Key tidak terlihat saat diketik atau ditempel:** normal. Prompt `API key Xingchi (input tersembunyi): ` tidak menampilkan karakter atau tanda bintang. Masukkan key sendiri lalu Enter. Key harus satu baris tanpa spasi atau kutip; jangan memasukkan teks placeholder.

**Belum ada akun atau akun aktif:** lihat `cdx list`. Tambahkan akun dengan `cdx login nama`, lalu gunakan `cdx use nama` jika diperlukan. Pada instalasi baru, akun pertama langsung aktif. Jika akun sudah ada tetapi pemilih aktif belum ada, wizard meminta `Pilih nama akun aktif (lihat akun yang sudah diadopsi): `; masukkan nama yang sudah terdaftar, bukan nama baru.

**Key salah atau file akun tidak valid:** gunakan `cdx login nama` untuk memasukkan ulang key. Jika nama sudah ada, jawab `y` lalu Enter pada `Akun sudah ada. Ganti key akun ini? [y/N]:`. Menolak membatalkan login tanpa mengubah key. Jika sudah ada akun aktif, pertanyaan `Jadikan akun ini aktif? [y/N]:` muncul setelah penyimpanan; Enter/`N` mempertahankan akun aktif sebelumnya.

**Nama akun ditolak:** gunakan nama sederhana seperti `sailox` atau `akun-kedua`. Nama harus 1–64 karakter, diawali huruf/angka, hanya berisi huruf/angka/`.`/`_`/`-`, dan tidak berakhir titik. Nama perangkat Windows seperti `CON` ditolak. Gunakan huruf besar/kecil yang sama dengan nama tersimpan.

**Setup/login menolak pipe atau terminal non-interaktif:** jalankan di terminal interaktif dengan input dan output langsung, bukan dari pipe/pengalihan atau runner otomatis. Input key juga membutuhkan terminal yang mendukung raw input tersembunyi. Jika terminal tidak mendukungnya, gunakan terminal lokal lain. Key tidak diterima sebagai argumen atau pipe.

**Dua terminal memakai akun yang tidak diinginkan:** gunakan `cdx --account sailox` di terminal pertama dan `cdx --account kerja` di terminal kedua. `cdx use` mengubah default proses baru secara global. Config dan sesi tetap dibagi, sehingga nama akun tidak memisahkan riwayat.

**Command pengelolaan ditolak karena akun override:** kosongkan `CDX_ACCOUNT` dan jangan gunakan `--account` bersama `setup`, `login`, `use`, `remove`, `update`, atau `uninstall`. Flag `--account` lebih diutamakan daripada `CDX_ACCOUNT` ketika menjalankan Codex.

## Doctor dan koneksi API

`[OK]` berarti pemeriksaan lokal terpenuhi. `[PERIKSA]` berarti kamu perlu mengikuti petunjuk pada baris tersebut. `cdx doctor` mengembalikan exit code 1 jika ada pemeriksaan yang belum lulus. Wizard tetap dapat menampilkan “Setup selesai” walau checklist belum lulus.

| Pemeriksaan/gejala | Tindakan |
| --- | --- |
| PATH terminal belum memuat bin cdx | Buka terminal baru setelah menyetujui PATH; jika tetap gagal, ikuti bagian PATH di atas. |
| Binary Codex belum ditemukan | Perbaiki pemasangan Codex atau PATH/override. |
| Folder/config belum ada atau versi app/state berbeda | Jalankan ulang setup; pertahankan config jika sudah ada dan tidak ingin menggantinya. |
| Akun aktif tidak terdaftar | Jalankan `cdx list`, lalu `cdx login nama` atau `cdx use nama` sesuai kebutuhan. |
| Izin akun pada Linux/macOS terlalu terbuka | Atur izin file akun menjadi `0600` atau lebih ketat, sesuai petunjuk doctor. Jangan membagikan isinya. |
| Peringatan ACL Windows | Periksa Properties > Security pada folder accounts dan file akun; batasi ke pengguna sendiri. Doctor tidak membuktikan ACL efektif. |

Doctor tidak menghubungi API Xingchi dan tidak memvalidasi nilai key, kuota/saldo, ketersediaan model, atau fitur Codex. Jika semua `[OK]` tetapi Codex gagal menghubungi API, periksa pesan Codex, koneksi internet, serta status key/kuota melalui layanan Xingchi. Masukkan ulang key hanya lewat `cdx login nama`; jangan kirim key untuk meminta bantuan.

Jika model atau effort ditolak, coba `cdx --effort medium`. Nilai yang diterima wrapper adalah `minimal`, `low`, `medium`, `high`, `xhigh`, `max`, tetapi dukungan bergantung pada versi Codex dan model Xingchi. cdx tidak menurunkan `max` atau mengganti model secara diam-diam; ganti model persisten hanya lewat `cdx --model sol` (`gpt-6.2-sol`), `cdx --model sol61` (`gpt-6.1-sol`), atau `cdx --model astra` (`gpt-6.3-astra`), dan sesi yang sedang jalan tidak berubah. Periksa config dengan `cdx config`; config lama hasil salinan mungkin belum memakai provider/model yang sesuai. Codex CLI diperbarui terpisah melalui npm, bukan oleh `cdx update`.

## Riwayat kosong atau ingin bantuan Codex

`cdx history` adalah alias ke `codex resume` asli. Picker Codex memakai filter folder kerja saat ini. Masuk ke folder proyek tempat sesi dibuat atau jalankan `cdx history --all` untuk melihat sesi dari folder lain. `cdx history --last` melanjutkan sesi terakhir yang sesuai filter tanpa picker. Opsi mengikuti versi Codex terpasang; lihat [referensi Codex resume](https://developers.openai.com/codex/cli/reference/#codex-resume).

Sesi baru cdx berada di `~/.cdx/home`, bukan home Codex utama `~/.codex`. Jika baru pertama memakai cdx, riwayat bisa kosong sampai kamu membuat sesi. Di Linux, penyalinan sesi lama hanya dilakukan jika kamu menyetujuinya di wizard. Semua akun cdx berbagi home dan riwayat yang sama.

Gunakan `cdx -- --help` untuk bantuan Codex asli; `cdx help` dan `cdx --help` menampilkan bantuan wrapper. `cdx --version` menampilkan versi Codex, sedangkan `cdx version` menampilkan wrapper/lingkungan lalu versi Codex.

## Update dan uninstall

**Update menolak instalasi ZIP/arsip:** instalasi tanpa `.git` tidak bisa update otomatis. Download asset ZIP (Windows) atau tar.gz (Linux/macOS) yang baru dari [GitHub Releases](https://github.com/Etherveo/cdx-wrapper/releases), ekstrak ke folder baru, lalu jalankan setup dari sana: `.\cdx.cmd setup` di PowerShell atau `./cdx setup` di Linux/macOS. ZIP juga bisa dipakai di Linux/macOS; jika `Permission denied`, jalankan `chmod +x ./cdx` dahulu. Git tidak diperlukan; Node.js >=20 tetap wajib. Gunakan runtime yang sama, tolak penggantian config, dan di Windows setujui adopsi agar akun, config, sesi, dan akun aktif dipertahankan.

**Sumber setup hilang/tidak tercatat atau bukan path absolut ke folder:** clone repo atau download ZIP release dari halaman yang sama, lalu jalankan setup dari folder itu. Setup mencatat sumber baru. Untuk mempertahankan data, gunakan runtime yang sama dan tolak penggantian config; di Windows setujui adopsi.

**Update menolak clone kotor:** simpan perubahan lokalmu sendiri sebelum update. cdx tidak menjalankan reset atau stash otomatis.

**Pull fast-forward gagal:** periksa remote/upstream clone secara manual. cdx tidak melakukan merge otomatis dan tidak menyalin app jika pull gagal. Update app tidak mengubah config, akun, sesi, atau launcher.

**Ingin uninstall sambil menyimpan data:** pada `cdx uninstall`, jawab `y` lalu Enter untuk pelepasan app/bin/PATH, kemudian Enter/`N` saat ditanya penghapusan seluruh akun/config/sesi. State juga dipertahankan.

**Ingin menghapus seluruh data runtime:** perlu persetujuan penghapusan data terpisah dan teks persis `HAPUS DATA`. Teks berbeda membatalkan seluruh uninstall. Clone sumber dan Codex global tetap dikelola terpisah.

**Akun aktif terakhir tidak dapat dihapus dengan `remove`:** tambahkan akun pengganti dahulu. Untuk menghapus semua data runtime, gunakan uninstall dengan pilihan penghapusan data yang eksplisit.

**App/bin terkunci pada Windows:** tutup proses cdx lain dan ikuti petunjuk untuk menghapus hanya folder app/bin pada runtime tersebut. Akun/config/sesi dipertahankan kecuali penghapusan data dipilih. Tidak ada tugas hapus tertunda tersembunyi. Buka terminal baru untuk membaca PATH yang diperbarui.

## Keterbatasan lanjutan

- **Marker PATH rusak:** periksa profile, pertahankan satu pasangan marker cdx yang lengkap untuk runtime tersebut, lalu ulangi setup. Jangan menghapus konfigurasi lain.
- **Symlink ditolak:** operasi tulis, penyalinan, atau penghapusan dapat menolak runtime/profile/source dengan komponen symlink. Gunakan direktori nyata.
- **Batch Windows:** `%`, `!`, newline, dan NUL ditolak pada argumen `.cmd/.bat`. Kutip kompleks juga dipengaruhi shell pemanggil. Gunakan binary Codex `.exe` asli melalui `CDX_CODEX_BIN` bila tersedia dan diperlukan. Detail ada di [manual Windows](manual-windows.md#powershell-izin-akun-dan-argumen-lanjutan).
- **Runtime khusus:** `CDX_ROOT` harus menunjuk folder khusus cdx, bukan home atau root filesystem. Jangan arahkan tes ke runtime pengguna sungguhan. Launcher hasil setup membutuhkan struktur bin dan app yang sesuai; jangan memindahkan launcher sendirian.

CI Windows, Linux, dan macOS pada Node 20 dan 24 sudah lulus, tetapi Windows/macOS belum diuji langsung pada perangkat asli. Tes lokal memakai runtime sementara dan Codex palsu; hasilnya tidak membuktikan login atau koneksi API Xingchi.

Kembali ke [README](../README.md) atau manual [Linux](manual-linux.md), [Windows](manual-windows.md), dan [macOS](manual-macos.md).
