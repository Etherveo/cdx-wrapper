## Perubahan untuk pengguna lama

**Untuk mengganti akun global, gunakan `cdx use --global <nama>`.** Sekarang `cdx use <nama>` memasang pin path yang berlaku di folder kerja dan subfoldernya. Pin folder terdekat menang. `cdx use --unset` melepas pin di folder saat ini saja. Semua bentuk `cdx use` langsung selesai tanpa membuka sesi.

Urutan pemilihan akun adalah **session > pin path terpanjang > global**. `--session` mengalahkan `CDX_ACCOUNT`. `--account` tetap tersedia sebagai alias usang `--session`. Perubahan global mempertahankan isi `~/.cdx/path-accounts.json` dan melaporkan jumlah pin yang memakai akun berbeda jika ada. Jalankan `cdx current` di folder proyek untuk memeriksa pilihan akun.

`cdx`, `cdx resume`, dan `cdx history` kini memakai `--no-daemon` agar sesi baru memakai akun yang dipilih. `exec`, `app-server`, `features`, dan perintah pengelolaan cdx tidak mendapat flag ini. Semua akun tetap berbagi config dan riwayat.

Setup dan update menetapkan `daemon_auto_start = false` di `[features]`. Jika config lama perlu diubah, cdx membuat `config.toml.backup-<waktu>` terlebih dahulu dan menjaga pengaturan lain tetap utuh. Pada instalasi lama, cdx menawarkan penghentian daemon sekali. **Jika disetujui, turn aktif di terminal lain yang memakai daemon itu akan putus.** Tekan Enter atau `N` untuk menolak. Sesi baru tetap memakai `--no-daemon`.

## Akun dan effort

Gunakan `cdx daftar [nama]` untuk menyimpan akun lewat prompt tersembunyi. `cdx login [nama]` tetap berfungsi sebagai alias. Pilih nama tanpa spasi, misalnya `kerja-2`. Akun pertama otomatis menjadi akun global.

Letakkan `--session`, `--account`, `--effort`, dan `--model` sebelum argumen Codex pertama. Misalnya, `cdx --session kerja-2 --effort ultra history --last` melanjutkan sesi terakhir dengan akun dan effort pilihanmu untuk satu proses. `--model` mengubah config secara persisten.

Pilihan effort mencakup `minimal`, `low`, `medium`, `high`, `xhigh`, `max`, dan `ultra`. Dukungan bergantung pada versi Codex dan model Xingchi.

## Pemasangan tanpa Git

Siapkan **Node.js >=20**, terminal interaktif, koneksi internet, dan API key Xingchi milik sendiri. Codex CLI perlu mendukung `--no-daemon`. Sertakan npm jika wizard perlu memasang Codex. Masukkan key hanya lewat prompt tersembunyi di `cdx setup` atau `cdx daftar`.

1. Download asset `cdx-wrapper-v<versi>.zip` untuk Windows atau `cdx-wrapper-v<versi>.tar.gz` untuk Linux/macOS, lalu ekstrak. `SHA256SUMS` berisi checksum kedua asset.
2. Buka terminal di folder hasil ekstrak `cdx-wrapper-<versi>`.
3. Jalankan `.\cdx.cmd setup` di PowerShell atau `./cdx setup` di Linux/macOS. Jika izin executable hilang saat ekstraksi ZIP di Linux/macOS, jalankan `chmod +x ./cdx` terlebih dahulu.
4. Ikuti wizard. Ketik `y` lalu Enter untuk menyetujui pemasangan Codex bila diperlukan dan penambahan PATH. Buka terminal baru, lalu jalankan `cdx doctor`.

**Untuk memperbarui instalasi ZIP atau tar.gz**, unduh arsip baru dari [GitHub Releases](https://github.com/Etherveo/cdx-wrapper/releases), ekstrak ke folder baru, dan jalankan setup dari sana. Gunakan runtime yang sama agar akun, pin, dan sesi tetap tersedia. Di Windows, setujui adopsi instalasi agar setup berlanjut.

**Untuk instalasi dari clone Git**, `cdx update` memerlukan clone bersih. Jika perintah tersebut masih dijalankan oleh wrapper lama yang hanya menyalin aplikasi, jalankan `cdx setup` sekali setelah update untuk menerapkan migrasi daemon.

CI mencakup Ubuntu, Windows, dan macOS dengan Node 20 dan 24. Tes menggunakan runtime sementara dan Codex tiruan. Dukungan layanan Xingchi perlu diperiksa terpisah.

Panduan lengkap ada di `README.md` dan folder `docs/` dalam arsip.
