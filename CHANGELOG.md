# Changelog

## Belum dirilis

### Pemilihan akun

- **Perubahan perilaku** — `cdx use <nama>` sekarang memasang pin path untuk folder kerja dan subfoldernya. Gunakan `cdx use --global <nama>` untuk mengganti default global. Perintah ini mempertahankan pin dan melaporkan jumlah pin dengan akun berbeda jika ada.
- `cdx use --unset` melepas pin di folder saat ini saja. Semua bentuk `cdx use` langsung selesai tanpa membuka sesi.
- Prioritas akun adalah **session > pin path terpanjang > global**. `cdx --session <nama>` memilih akun untuk satu proses dan mengalahkan `CDX_ACCOUNT`. `--account` tetap dikenali sebagai alias usang. `cdx current` dan `cdx list` menunjukkan pilihan efektif.
- `~/.cdx/path-accounts.json` menyimpan pin berdasarkan path absolut. Saat file ini diperlukan tetapi rusak atau tidak terbaca, cdx berhenti dengan pesan kesalahan. `cdx doctor` memeriksa pin dan akun global.
- `cdx daftar [nama]` menjadi perintah utama untuk mendaftarkan akun. `cdx login [nama]` tetap tersedia sebagai alias. Pesan validasi nama menyertakan contoh tanpa spasi.

### Sesi dan konfigurasi

- `cdx`, `cdx resume`, dan `cdx history` menambahkan `--no-daemon` agar proses baru memakai akun yang dipilih. `cdx history --last` menjalankan `codex --no-daemon resume --last`. Perintah `exec`, `app-server`, `features`, dan pengelolaan cdx tidak mendapat flag ini.
- Setup dan update mengatur `daemon_auto_start = false` di `[features]`. cdx mencadangkan config lama sebelum perubahan dan mempertahankan pengaturan lainnya.
- Pada instalasi lama, cdx menawarkan [penghentian daemon](README.md#4-migrasi-daemon-lama) sekali dengan konfirmasi terpisah. Jika disetujui, turn aktif di terminal lain yang memakai daemon itu akan putus. Jika ditolak, sesi baru tetap memakai `--no-daemon`.
- `--effort ultra` meneruskan `model_reasoning_effort="ultra"` untuk satu proses. Pilihan di wizard, help, dan doctor kini mencakup `minimal`, `low`, `medium`, `high`, `xhigh`, `max`, dan `ultra`.
- `cdx --model sol|sol61|astra` mengubah `model` dan `review_model` secara persisten. Default setup kini `gpt-6.2-sol`. Letakkan `--session`, `--account`, `--effort`, dan `--model` sebelum argumen Codex pertama.

### Distribusi

- Repo berganti nama dari `cdx-warping` menjadi `cdx-wrapper`. Arsip v0.1.0 tetap bernama `cdx-warping-*`. Rilis berikutnya memakai `cdx-wrapper-*`.

## 0.1.0 — 2026-12-11

- Core Node.js >=20 tanpa dependency/build untuk Windows, Linux, macOS; launcher clone dan runtime terpasang.
- Runtime terpisah, akun Xingchi dengan input tersembunyi, pilihan akun/effort per proses, passthrough terminal dan status Codex.
- Wizard setup/init, mode manual, PATH idempotent, adopsi Windows serta penyalinan data Linux opsional.
- `history` sebagai alias `resume`; help wrapper dan pemisah `--`; versi wrapper serta versi asli.
- Doctor read-only, lokasi/buka config, update app via clone bersih, remove akun, uninstall yang mempertahankan data secara default.
- Asset release ZIP dan tar.gz tanpa Git, checksum SHA256SUMS, serta workflow tag `v*` yang memeriksa versi, tes, dan secret scan sebelum menerbitkan release.
- Instalasi ZIP/arsip menolak `cdx update` dengan petunjuk download release baru dan setup ulang. Tes setup dari dua folder arsip membuktikan akun, config yang tidak diganti, sesi, dan akun aktif tetap utuh pada runtime yang sama.
- CI Ubuntu, Windows, dan macOS pada Node 20 dan 24 lulus. Windows/macOS belum diuji pada perangkat asli; API Xingchi sungguhan belum diuji. Tes lokal memakai home/runtime sementara dan Codex palsu.
