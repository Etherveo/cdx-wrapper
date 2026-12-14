cdx-wrapper tersedia sebagai ZIP/tar.gz untuk pemasangan tanpa Git.

Prasyarat: **Node.js >=20** dan API key Xingchi milik sendiri. Sertakan npm jika wizard perlu memasang Codex CLI; gunakan terminal interaktif dan koneksi internet. Masukkan key hanya melalui prompt tersembunyi setup/login.

1. Download asset `cdx-wrapper-v<versi>.zip` untuk Windows atau `cdx-wrapper-v<versi>.tar.gz` untuk Linux/macOS, lalu ekstrak. `SHA256SUMS` berisi checksum kedua asset.
2. Buka terminal di folder hasil ekstrak `cdx-wrapper-<versi>`.
3. Windows (PowerShell): jalankan `.\cdx.cmd setup`. Linux/macOS: jalankan `./cdx setup`. ZIP juga bisa dipakai di Linux/macOS; jika izin executable tidak dipertahankan oleh pengekstrak, jalankan `chmod +x ./cdx` terlebih dahulu.
4. Ikuti wizard; ketik `y` lalu Enter untuk menyetujui pemasangan Codex bila diperlukan dan penambahan PATH. Buka terminal baru, lalu jalankan `cdx doctor`.

**Instalasi ZIP/arsip tidak bisa update otomatis.** `cdx update` akan menolak. Download release baru dari [GitHub Releases](https://github.com/Etherveo/cdx-wrapper/releases), ekstrak ke folder baru, lalu jalankan setup lagi dari sana. Gunakan runtime yang sama dan jawab tidak pada penggantian config agar akun, config, sesi, dan akun aktif dipertahankan. Di Windows, setujui adopsi instalasi agar setup berlanjut.

CI Ubuntu, Windows, dan macOS pada Node 20 dan 24 lulus. Windows/macOS belum diuji pada perangkat asli; API Xingchi sungguhan belum diuji. Tes lokal memakai home/runtime sementara dan Codex palsu.

Panduan lengkap ada di `README.md` dan folder `docs/` dalam arsip.
