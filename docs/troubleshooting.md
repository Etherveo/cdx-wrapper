# Pemecahan masalah

Mulai dengan `cdx doctor`, lalu `cdx config` untuk melihat lokasi instalasi. Doctor hanya membaca data yang diperlukan untuk pemeriksaan dan tidak memuat nilai key. Jika `cdx` belum dikenali, gunakan launcher dari folder clone/hasil ekstrak atau path lengkap seperti di bawah.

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

Di Windows, jika ditanya `Adopsi instalasi ini dan perbarui app/launcher? [y/N]:`, jawab **`y` lalu Enter** agar setup berlanjut. Pada `Tambahkan folder bin cdx ke PATH pengguna? [y/N]:`, jawab **`y` lalu Enter**. Buka terminal baru sesudahnya.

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
- Jika ada turn aktif di terminal lain, tekan Enter atau `N` ketika ditawari stop daemon. Sesi baru tetap memakai `--no-daemon`.
- Penyalinan data lama di Linux opsional; tolak jika tidak diperlukan. Data sumber tidak dihapus dan tujuan yang sudah ada dilewati.
- Pada config yang sudah ada, cdx hanya menyesuaikan `daemon_auto_start` dan mencadangkan file sebelum perubahan. Lihat [migrasi daemon](../README.md#4-migrasi-daemon-lama).

Jika config belum ada, setup akan membuatnya. Mode `setup --manual` memakai model dan effort default saat membuat config dan menunda tawaran stop daemon. Untuk alur lengkap, gunakan `setup` tanpa `--manual`.

## Migrasi daemon dan config

**Akun di sesi yang sudah berjalan belum berubah.** Pilihan akun berlaku untuk proses baru. Jalankan `cdx current` di folder kerja, lalu buka `cdx`, `cdx resume`, atau `cdx history`. Ketiganya memakai `--no-daemon` agar Codex membaca key proses baru. Misalnya, `cdx history --last` menjadi `codex --no-daemon resume --last`. Perintah `exec`, `app-server`, `features`, dan pengelolaan cdx tidak mendapat tambahan flag ini.

**Codex menolak `--no-daemon`.** Periksa `codex --help` dan lokasi binary yang ditampilkan `cdx config`. Jika perlu, perbarui Codex CLI melalui metode pemasangannya. `cdx update` memperbarui wrapper saja. Jika `cdx help` belum mencantumkan `--session` dan `ultra`, periksa apakah PATH masih menunjuk launcher lama.

**Tawaran stop daemon tidak muncul.** Instalasi baru langsung memakai `daemon_auto_start = false`. Pada runtime lama, setup interaktif atau update menawarkan penghentian sekali saat Codex tersedia. Mode manual menunda pertanyaan. Jika versi lama hanya menyalin app saat update, jalankan `cdx setup` dengan wrapper baru. Setelah tawaran dijawab, cdx mencatatnya di `state.json`.

**Daemon lama masih berjalan.** Menolak penghentian tetap aman untuk sesi baru. Jika perlu menghentikannya belakangan, tunggu hingga semua terminal yang memakai daemon tersebut selesai bekerja. **Turn aktif akan putus.** Periksa `CODEX_HOME` dengan `cdx config` sebelum menjalankan `cdx app-server daemon stop`. Perintah eksplisit ini langsung diteruskan ke Codex.

**Config gagal dimigrasikan.** Setup dan update mencadangkan file sebagai `config.toml.backup-<waktu>` sebelum menulis perubahan. Jika nilainya sudah `false`, tidak ada cadangan baru. Buka `cdx config --open` dan periksa formatnya.

- Dalam tabel `[features]`, gunakan satu baris `daemon_auto_start = false`. Pertahankan pengaturan lain.
- Jika config memakai kunci bertitik di bagian teratas, cdx mempertahankan bentuk `features.daemon_auto_start = false`. Hindari mendefinisikan tabel yang sama dua kali.
- Untuk tabel sebaris seperti `features = { goals = true }`, migrasi berhenti tanpa menulis ulang config. Pindahkan entri tersebut ke tabel `[features]` tersendiri dengan nilai yang sama, lalu ulangi setup.

## Akun, key, dan terminal interaktif

**Key tidak terlihat saat diketik atau ditempel:** normal. Prompt `API key Xingchi (input tersembunyi): ` tidak menampilkan karakter atau tanda bintang. Masukkan key sendiri lalu Enter. Key harus satu baris tanpa spasi atau kutip; jangan memasukkan teks placeholder.

**Belum ada akun global.** Lihat `cdx list`. Tambahkan akun dengan `cdx daftar nama`, lalu gunakan `cdx use --global nama` jika diperlukan. Akun pertama otomatis menjadi akun global.

**Key salah atau file akun tidak valid.** Gunakan `cdx daftar nama` (alias `cdx login nama`) untuk memasukkan ulang key. Konfirmasi penggantian key saat diminta. Tekan Enter pada `Jadikan akun ini akun global? [y/N]:` untuk mempertahankan akun global sebelumnya.

**Nama akun ditolak.** Gunakan 1–64 karakter tanpa spasi, misalnya `sailox` atau `akun-kedua`. Awali dengan huruf ASCII atau angka. Selanjutnya boleh memakai huruf ASCII, angka, `.`, `_`, atau `-`. Nama yang berakhir titik dan nama perangkat Windows seperti `CON` ditolak. Gunakan huruf besar dan kecil yang sama dengan nama tersimpan.

**Setup/daftar menolak pipe atau terminal non-interaktif:** jalankan di terminal interaktif dengan input dan output langsung, bukan dari pipe/pengalihan atau runner otomatis. Input key juga membutuhkan terminal yang mendukung raw input tersembunyi. Jika terminal tidak mendukungnya, gunakan terminal lokal lain. Key tidak diterima sebagai argumen atau pipe.

## Akun yang dipakai dan pin path

Jalankan `cdx current` di folder yang bermasalah. Tanda `*` di `cdx list` juga menunjukkan akun yang akan dipakai. Urutan prioritasnya **session > pin path terpanjang > global**.

1. **Session.** `cdx --session kerja` memilih akun untuk satu proses. Flag ini mengalahkan `CDX_ACCOUNT`. Bila variabel tersebut terisi, nilainya lebih diutamakan daripada pin. `--account` masih diterima sebagai alias usang `--session`.
2. **Pin path.** `cdx use kerja` memasang pin persisten di folder tempat perintah dijalankan. Pin terdekat berlaku untuk semua subfolder sampai ada pin lain yang lebih spesifik. Jalankan `cdx use --unset` di folder asal pin. Menjalankannya di subfolder tanpa pin sendiri akan mempertahankan pin induk.
3. **Global.** `cdx use --global sailox` mengganti default global. Jika ada pin untuk akun berbeda, cdx menyebut jumlahnya. Perubahan global mempertahankan pin dan tidak mengubah sesi yang sudah berjalan.

Semua bentuk `cdx use` selesai tanpa membuka sesi. Untuk membandingkan pilihan dua terminal, jalankan `cdx --session sailox current` dan `cdx --session kerja current`. Keduanya hanya menampilkan nama akun.

**File pin rusak atau tidak terbaca.** Lihat folder runtime di `cdx config`. Lokasi default file pin adalah `~/.cdx/path-accounts.json` atau `%USERPROFILE%\.cdx\path-accounts.json`. File ini baru dibuat saat pin pertama dipasang. Bila cdx perlu membaca file yang rusak, proses berhenti tanpa beralih ke akun global.

Periksa izin baca dan format JSON. File harus berupa objek yang memetakan path absolut ke nama akun. Hindari dua entri yang merujuk path yang sama setelah normalisasi. Pada Windows, huruf besar dan kecil diabaikan, termasuk pada drive. Pada POSIX, kapitalisasi path dipertahankan. Setelah memperbaiki file, jalankan `cdx doctor` dan `cdx current`.

**Akun pin sudah dihapus.** `cdx remove` memperingatkan jika ada pin yang merujuk akun itu. Pin tetap tersimpan. Masuk ke folder asal pin, lalu jalankan `cdx use nama-pengganti` dengan nama yang terdaftar atau `cdx use --unset` untuk mewarisi pin induk atau akun global.

**Flag tidak berpengaruh.** Letakkan `--session`, `--account`, `--effort`, dan `--model` sebelum argumen Codex pertama. Gunakan `cdx --session kerja --effort ultra history --last`. Flag sesudah `history` diteruskan langsung ke `resume`. Pemisah `--` menghentikan pengenalan perintah dan flag wrapper.

**Perintah pengelolaan ditolak karena pilihan sesi.** Kosongkan `CDX_ACCOUNT` dan jangan gunakan `--session` atau `--account` bersama `setup`, `init`, `daftar`, `login`, `use`, `remove`, `update`, atau `uninstall`.

## Doctor dan koneksi API

`[OK]` berarti pemeriksaan lokal terpenuhi. `[PERIKSA]` berarti kamu perlu mengikuti petunjuk pada baris tersebut. `cdx doctor` mengembalikan exit code 1 jika ada pemeriksaan yang belum lulus. Wizard tetap dapat menampilkan “Setup selesai” walau checklist belum lulus.

| Pemeriksaan/gejala | Tindakan |
| --- | --- |
| PATH terminal belum memuat bin cdx | Buka terminal baru setelah menyetujui PATH; jika tetap gagal, ikuti bagian PATH di atas. |
| Binary Codex belum ditemukan | Perbaiki pemasangan Codex atau PATH/override. |
| Folder/config belum ada atau versi app/state berbeda | Jalankan ulang setup. |
| Akun global tidak terdaftar | Jalankan `cdx list`, lalu `cdx daftar nama` atau `cdx use --global nama` sesuai kebutuhan. |
| Pin path tidak terbaca atau akun pin tidak terdaftar | Periksa [file pin dan pilihan akun](#akun-yang-dipakai-dan-pin-path) di runtime yang ditampilkan `cdx config`. |
| Izin akun pada Linux/macOS terlalu terbuka | Atur izin file akun menjadi `0600` atau lebih ketat, sesuai petunjuk doctor. Jangan membagikan isinya. |
| Peringatan ACL Windows | Periksa Properties > Security pada folder accounts dan file akun; batasi ke pengguna sendiri. Doctor tidak membuktikan ACL efektif. |

Doctor tidak menghubungi API Xingchi dan tidak memvalidasi nilai key, kuota/saldo, ketersediaan model, atau fitur Codex. Jika semua `[OK]` tetapi Codex gagal menghubungi API, periksa pesan Codex, koneksi internet, serta status key/kuota melalui layanan Xingchi. Masukkan ulang key hanya lewat `cdx daftar nama`. Jangan kirim key untuk meminta bantuan.

Jika effort ditolak, coba `cdx --effort medium`. Wrapper menerima `minimal`, `low`, `medium`, `high`, `xhigh`, `max`, dan `ultra`. `cdx --effort ultra` meneruskan `-c 'model_reasoning_effort="ultra"'` untuk satu proses. Wizard menyimpan pilihan effort saat membuat config baru. Dukungan bergantung pada versi Codex dan model Xingchi. cdx tidak menurunkan effort secara otomatis.

Jika model ditolak, periksa config dengan `cdx config`. Config lama hasil salinan mungkin belum memakai provider atau model yang sesuai. Untuk mengganti model secara persisten, gunakan `cdx --model sol` (`gpt-6.2-sol`), `cdx --model sol61` (`gpt-6.1-sol`), atau `cdx --model astra` (`gpt-6.3-astra`). Sesi yang sedang berjalan tetap memakai model sebelumnya. Codex CLI diperbarui terpisah melalui npm.

## Riwayat kosong atau ingin bantuan Codex

`cdx history` adalah alias ke `codex --no-daemon resume`. Picker Codex memakai filter folder kerja saat ini. Masuk ke folder proyek tempat sesi dibuat atau jalankan `cdx history --all` untuk melihat sesi dari folder lain. `cdx history --last` melanjutkan sesi terakhir yang sesuai filter tanpa picker. Opsi mengikuti versi Codex terpasang; lihat [referensi Codex resume](https://developers.openai.com/codex/cli/reference/#codex-resume).

Sesi baru cdx berada di `~/.cdx/home`, bukan home Codex utama `~/.codex`. Jika baru pertama memakai cdx, riwayat bisa kosong sampai kamu membuat sesi. Di Linux, penyalinan sesi lama hanya dilakukan jika kamu menyetujuinya di wizard. Semua akun cdx berbagi home dan riwayat yang sama.

Gunakan `cdx -- --help` untuk bantuan Codex asli; `cdx help` dan `cdx --help` menampilkan bantuan wrapper. `cdx --version` menampilkan versi Codex, sedangkan `cdx version` menampilkan wrapper/lingkungan lalu versi Codex.

## Update dan uninstall

**Update menolak instalasi ZIP/arsip:** instalasi tanpa `.git` tidak bisa update otomatis. Download asset ZIP (Windows) atau tar.gz (Linux/macOS) yang baru dari [GitHub Releases](https://github.com/Etherveo/cdx-wrapper/releases), ekstrak ke folder baru, lalu jalankan setup dari sana: `.\cdx.cmd setup` di PowerShell atau `./cdx setup` di Linux/macOS. ZIP juga bisa dipakai di Linux/macOS; jika `Permission denied`, jalankan `chmod +x ./cdx` dahulu. Git tidak diperlukan; Node.js >=20 tetap wajib. Gunakan runtime yang sama agar akun, pin, dan sesi tetap tersedia. Di Windows setujui adopsi.

**Sumber setup hilang/tidak tercatat atau bukan path absolut ke folder:** clone repo atau download ZIP release dari halaman yang sama, lalu jalankan setup dari folder itu. Setup mencatat sumber baru. Untuk mempertahankan data, gunakan runtime yang sama. Di Windows setujui adopsi.

**Update menolak clone kotor:** simpan perubahan lokalmu sendiri sebelum update. cdx tidak menjalankan reset atau stash otomatis.

**Pull fast-forward gagal:** periksa remote/upstream clone secara manual. cdx tidak melakukan merge otomatis dan tidak menyalin app jika pull gagal. Jika pull gagal, config, akun, pin, sesi, dan launcher tetap utuh.

**Ingin uninstall sambil menyimpan data:** pada `cdx uninstall`, jawab `y` lalu Enter untuk pelepasan app/bin/PATH, kemudian Enter/`N` saat ditanya penghapusan seluruh akun/pin/config/sesi. State juga dipertahankan.

**Ingin menghapus seluruh data runtime:** perlu persetujuan penghapusan data terpisah dan teks persis `HAPUS DATA`. Teks berbeda membatalkan seluruh uninstall. Clone sumber dan Codex global tetap dikelola terpisah.

**Akun global terakhir tidak dapat dihapus dengan `remove`:** tambahkan akun pengganti dahulu. Untuk menghapus semua data runtime, gunakan uninstall dengan pilihan penghapusan data yang eksplisit.

**App/bin terkunci pada Windows.** Tutup proses cdx lain dan ikuti petunjuk untuk menghapus hanya folder app/bin pada runtime tersebut. Akun, pin, config, dan sesi dipertahankan kecuali penghapusan data dipilih. Tidak ada tugas hapus tertunda tersembunyi. Buka terminal baru untuk membaca PATH yang diperbarui.

## Keterbatasan lanjutan

- **Marker PATH rusak:** periksa profile, pertahankan satu pasangan marker cdx yang lengkap untuk runtime tersebut, lalu ulangi setup. Jangan menghapus konfigurasi lain.
- **Symlink ditolak:** operasi tulis, penyalinan, atau penghapusan dapat menolak runtime/profile/source dengan komponen symlink. Gunakan direktori nyata.
- **Batch Windows:** `%`, `!`, newline, dan NUL ditolak pada argumen `.cmd/.bat`. Kutip kompleks juga dipengaruhi shell pemanggil. Gunakan binary Codex `.exe` asli melalui `CDX_CODEX_BIN` bila tersedia dan diperlukan. Detail ada di [manual Windows](manual-windows.md#powershell-izin-akun-dan-argumen-lanjutan).
- **Runtime khusus:** `CDX_ROOT` harus menunjuk folder khusus cdx, bukan home atau root filesystem. Jangan arahkan tes ke runtime pengguna sungguhan. Launcher hasil setup membutuhkan struktur bin dan app yang sesuai; jangan memindahkan launcher sendirian.

CI mencakup Windows, Linux, dan macOS dengan Node 20 dan 24. Tes lokal memakai runtime sementara dan Codex tiruan sehingga tidak membuktikan koneksi API Xingchi.

Kembali ke [README](../README.md) atau manual [Linux](manual-linux.md), [Windows](manual-windows.md), dan [macOS](manual-macos.md).
