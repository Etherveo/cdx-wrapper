# Changelog

## Belum dirilis

- Repo diganti nama dari `cdx-warping` menjadi `cdx-wrapper`; asset v0.1.0 yang sudah terbit tetap bernama `cdx-warping-*`, workflow release berikutnya memakai `cdx-wrapper-*`.
- `cdx --model sol|sol61|astra` mengubah `model` dan `review_model` persisten di config; default setup kini `gpt-6.2-sol`.

## 0.1.0 — 2026-12-11

- Core Node.js >=20 tanpa dependency/build untuk Windows, Linux, macOS; launcher clone dan runtime terpasang.
- Runtime terpisah, akun Xingchi dengan input tersembunyi, pilihan akun/effort per proses, passthrough terminal dan status Codex.
- Wizard setup/init, mode manual, PATH idempotent, adopsi Windows serta penyalinan data Linux opsional.
- `history` sebagai alias `resume`; help wrapper dan pemisah `--`; versi wrapper serta versi asli.
- Doctor read-only, lokasi/buka config, update app via clone bersih, remove akun, uninstall yang mempertahankan data secara default.
- Asset release ZIP dan tar.gz tanpa Git, checksum SHA256SUMS, serta workflow tag `v*` yang memeriksa versi, tes, dan secret scan sebelum menerbitkan release.
- Instalasi ZIP/arsip menolak `cdx update` dengan petunjuk download release baru dan setup ulang. Tes setup dari dua folder arsip membuktikan akun, config yang tidak diganti, sesi, dan akun aktif tetap utuh pada runtime yang sama.
- CI Ubuntu, Windows, dan macOS pada Node 20 dan 24 lulus. Windows/macOS belum diuji pada perangkat asli; API Xingchi sungguhan belum diuji. Tes lokal memakai home/runtime sementara dan Codex palsu.
