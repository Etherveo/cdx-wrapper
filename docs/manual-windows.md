# Pemasangan Windows

Untuk mulai dengan wizard, ikuti [README: mulai setup](../README.md#mulai-setup) dan [cara menjawab setiap pertanyaan](../README.md#menjawab-wizard-langkah-demi-langkah). Jalur manual di bawah memakai PowerShell dan User PATH; perubahan Machine PATH tidak diperlukan.

Siapkan Node.js >=20, npm bila perlu memasang Codex, terminal interaktif, serta API key Xingchi. Semua command pemasangan di bawah dijalankan **dari folder clone repo atau hasil ekstrak release**. Jangan menulis key ke argumen command atau file contoh.

Untuk memasang tanpa Git di Windows, unduh `cdx-wrapper-v<versi>.zip` dari [GitHub Releases](https://github.com/Etherveo/cdx-wrapper/releases) lalu ekstrak. Pilih rilis yang menyebut pin path, `--no-daemon`, dan `--effort ultra`. Arsip lama `cdx-warping-v0.1.0.*` mendahului perubahan ini. Lihat [pilihan sumber instalasi](../README.md#tanpa-git-download-release).

## Pilihan yang disarankan: wizard

```powershell
.\cdx.cmd setup
```

Untuk menyetujui pertanyaan `[y/N]`, ketik `y` lalu Enter. Enter saja atau `N` berarti menolak. Pada instalasi baru, setujui pemasangan Codex bila ditawarkan dan penambahan PATH. Saat membuat config, wizard menawarkan model `gpt-6.2-sol` dan effort `medium` sebagai default. Pilihan effort adalah `minimal`, `low`, `medium`, `high`, `xhigh`, `max`, dan `ultra`.

Runtime default adalah `%USERPROFILE%\.cdx`. Semua akun berbagi config dan riwayat di `%USERPROFILE%\.cdx\home`. Jika folder `accounts` atau `home` sudah ada di runtime, wizard menawarkan adopsi. Setujui dengan `y` untuk memperbarui app dan launcher sambil memakai data lama di tempat. Menolak adopsi membatalkan setup. Konfirmasi penghentian daemon diberikan terpisah.

Pada runtime lama, setup interaktif atau update menawarkan [penghentian daemon](../README.md#4-migrasi-daemon-lama) satu kali setelah Codex tersedia. **Jika disetujui, turn aktif di terminal lain yang memakai daemon itu akan putus.** Tekan Enter atau `N` untuk membiarkannya berjalan. `cdx`, `cdx resume`, dan `cdx history` tetap memakai `--no-daemon`.

## Jalur manual

### 1. Periksa Node dan sediakan Codex

```powershell
node --version
codex --version
```

Node harus versi 20 atau lebih baru. Jika belum dikenali, pasang Node beserta npm dan buka PowerShell baru. Jika Codex belum ditemukan, jalankan:

```powershell
npm install -g @openai/codex
```

Jika Codex sudah terpasang, periksa apakah `codex --help` mencantumkan `--no-daemon`. Jika belum, perbarui Codex CLI sebelum membuka sesi interaktif. Setelah mengubah PATH, buka PowerShell baru.

### 2. Siapkan aplikasi cdx

```powershell
.\cdx.cmd setup --manual
```

Mode manual menyalin app dan launcher ke `%USERPROFILE%\.cdx` serta membuat config default bila belum ada. Setup dan update menetapkan `daemon_auto_start = false` di `[features]`. Jika config lama perlu diubah, cdx membuat `config.toml.backup-<waktu>` dulu dan mempertahankan pengaturan lain. Jika nilainya sudah `false`, cdx melewati penulisan.

`setup --manual` tidak memasang Codex, mendaftarkan akun, mengubah PATH, atau menjalankan doctor. Tawaran stop daemon ditunda sampai setup interaktif atau update berikutnya.

### 3. Simpan key lewat prompt tersembunyi

```powershell
& "$env:USERPROFILE\.cdx\bin\cdx.cmd" daftar sailox
```

`cdx daftar [nama]` meminta nama jika kamu tidak menuliskannya. `cdx login [nama]` tetap tersedia sebagai alias. Gunakan nama tanpa spasi seperti `sailox` atau `kerja-2`. Masukkan key hanya di prompt tersembunyi, lalu tekan Enter. Akun pertama otomatis menjadi akun global. Penggantian key memerlukan konfirmasi.

### 4. Tambahkan folder bin ke User PATH bila diinginkan

Kamu bisa terus memakai launcher dengan path lengkap. Untuk cukup mengetik `cdx`, jalankan command PowerShell berikut. Command ini mempertahankan entri PATH lain, membuang duplikat lokasi bin cdx, lalu menambahkan satu entri pada **User PATH**:

```powershell
$cdxBin = Join-Path $env:USERPROFILE '.cdx\bin'
$userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
$parts = @($userPath -split ';' | Where-Object { $_ -and $_.Trim('"').Replace('/', '\').TrimEnd('\') -ine $cdxBin.Replace('/', '\').TrimEnd('\') })
[Environment]::SetEnvironmentVariable('Path', (($parts + $cdxBin) -join ';'), 'User')
```

Alternatifnya, ulangi `.\cdx.cmd setup` dari folder clone/hasil ekstrak, setujui adopsi dan setujui penambahan PATH. Perubahan ini tidak mengubah PATH terminal yang sedang terbuka.

### 5. Buka terminal baru dan periksa

Tutup terminal, buka PowerShell baru, lalu jalankan:

```powershell
cdx doctor
```

Jika belum menambah PATH, gunakan:

```powershell
& "$env:USERPROFILE\.cdx\bin\cdx.cmd" doctor
```

Dalam keadaan itu, `[PERIKSA]` pada PATH memang perlu diselesaikan jika ingin memakai command singkat. Perbaiki pemeriksaan lain sesuai petunjuk. Setelah siap, masuk ke folder proyek lalu jalankan `cdx` untuk sesi baru atau `cdx history` untuk melanjutkan sesi. Lihat [perintah sehari-hari](../README.md#perintah-sehari-hari).

### 6. Pilih akun dari folder proyek

Urutan prioritasnya **session > pin path terpanjang > global**. `--session` mengalahkan `CDX_ACCOUNT` dan hanya berlaku untuk satu proses. `--account` adalah alias usang `--session`. Letakkan `--session`, `--account`, `--effort`, dan `--model` sebelum argumen Codex pertama.

Contoh ini memakai akun `sailox` dan `kerja` yang sudah terdaftar, PATH yang sudah siap, dan `CDX_ACCOUNT` yang kosong.

```powershell
cdx.cmd use --global sailox
cdx.cmd use kerja
cdx.cmd current
cdx.cmd --session sailox --effort ultra history --last
cdx.cmd current
cdx.cmd use --unset
```

Kedua pemanggilan `current` menampilkan `kerja`. Hanya proses `history` memakai `sailox` dengan effort `ultra`. Semua bentuk `cdx use` selesai tanpa membuka sesi. Mengganti akun global mempertahankan pin dan menyebut jumlah pin yang berbeda jika ada.

Pin di `%USERPROFILE%\.cdx\path-accounts.json` berlaku untuk subfolder. Pin terdekat menang. `cdx use --unset` melepas pin folder saat ini saja sehingga pin induk atau akun global berlaku lagi. `C:\Proyek` dan `c:\proyek` merujuk pin yang sama. Gunakan kapitalisasi nama akun sesuai `cdx list`. Lihat [contoh dua terminal](../README.md#akun-dan-dua-terminal).

## PowerShell, izin akun, dan argumen lanjutan

Jika execution policy memblokir `cdx.ps1`, gunakan **`cdx.cmd`** secara eksplisit, misalnya `cdx.cmd doctor`. Tidak perlu menurunkan execution policy global. Launcher `.cmd` juga bisa dipanggil dari CMD. Ketika memanggil path berisi spasi di PowerShell, gunakan operator `&`, misalnya `& 'C:\folder clone\cdx.cmd' help`.

Saat menyimpan akun, cdx mencoba membatasi ACL folder/file akun ke SID pengguna saat ini melalui `icacls`. Jika gagal, periksa Properties > Security pada folder `accounts` dan tiap file akun. Key disimpan sebagai teks lokal, bukan dienkripsi. Doctor memeriksa file akun biasa tetapi tidak membuktikan ACL efektif.

Untuk penggunaan lanjutan:

- Codex dicari di PATH; di setiap direktori, urutannya `.exe`, `.cmd`, lalu `.bat`. `CDX_CODEX_BIN` dapat memilih path absolut binary Codex asli; jangan menunjuk launcher cdx.
- Saat binary Codex berupa `.cmd`/`.bat`, argumen `%`, `!`, newline, dan NUL ditolak. Path batch juga memiliki pembatasan karakter. Untuk kebutuhan tersebut gunakan binary `.exe` asli bila tersedia.
- CMD/PowerShell dapat mengubah kutip sebelum argumen mencapai Node. PowerShell modern atau pemanggilan core Node langsung dapat membantu untuk kutip kompleks, tetapi aturan batch tetap berlaku jika Codex yang dipanggil adalah shim `.cmd`.
- Penerusan sinyal mengikuti kemampuan Node/Windows; Windows tidak menyediakan semantik sinyal POSIX penuh.
- Runtime khusus dapat dipilih melalui `CDX_ROOT`. Gunakan folder khusus dengan path nyata, bukan home, root filesystem, atau symlink. Contoh manual ini memakai lokasi default.

## Perawatan dan uninstall

**Instalasi dari arsip** diperbarui dengan mengunduh rilis baru, mengekstraknya ke folder baru, lalu menjalankan `.\cdx.cmd setup` dari sana. Gunakan runtime yang sama agar akun, pin, dan sesi tetap tersedia. Setujui adopsi instalasi agar setup berlanjut.

Untuk jalur Git, `cdx update` memerlukan clone sumber yang ada dan bersih. Setelah konfirmasi, update menjalankan `git pull --ff-only` lalu memperbarui app dan memeriksa pengaturan daemon. Akun, pin, sesi, dan launcher tetap tersedia. Codex asli diperbarui terpisah melalui npm.

`cdx uninstall` meminta konfirmasi pelepasan app/bin/User PATH. Data disimpan kecuali kamu menyetujui penghapusan akun/pin/config/sesi dan mengetik persis `HAPUS DATA`. Teks yang berbeda membatalkan seluruh uninstall. Instalasi Codex global dan clone sumber tidak dihapus.

Jika app/bin dikunci proses lain atau antivirus, tutup proses cdx lain lalu ikuti petunjuk untuk menghapus hanya folder app/bin yang disebutkan. Tidak ada penghapusan tertunda di background. Untuk melepas entri User PATH secara manual, gunakan:

```powershell
$cdxBin = Join-Path $env:USERPROFILE '.cdx\bin'
$userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
$parts = @($userPath -split ';' | Where-Object { $_ -and $_.Trim('"').Replace('/', '\').TrimEnd('\') -ine $cdxBin.Replace('/', '\').TrimEnd('\') })
[Environment]::SetEnvironmentVariable('Path', ($parts -join ';'), 'User')
```

Buka terminal baru setelah perubahan PATH/uninstall. Detail tambahan ada di [troubleshooting](troubleshooting.md).

CI mencakup Windows dengan Node 20 dan 24. Pengujian langsung di perangkat Windows tetap diperlukan.
