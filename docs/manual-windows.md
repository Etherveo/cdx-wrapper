# Pemasangan Windows

Untuk mulai dengan wizard, ikuti [README: mulai setup](../README.md#mulai-setup) dan [cara menjawab setiap pertanyaan](../README.md#menjawab-wizard-langkah-demi-langkah). Jalur manual di bawah memakai PowerShell dan User PATH; perubahan Machine PATH tidak diperlukan.

Siapkan Node.js >=20, npm bila perlu memasang Codex, terminal interaktif, serta API key Xingchi. Semua command pemasangan di bawah dijalankan **dari folder clone repo atau hasil ekstrak release**. Jangan menulis key ke argumen command atau file contoh.

Untuk memasang tanpa Git, download asset dari [GitHub Releases](https://github.com/Etherveo/cdx-wrapper/releases): **ZIP untuk Windows** atau **tar.gz untuk Linux/macOS**. Ekstrak, lalu buka terminal di folder hasil ekstrak (`cdx-warping-0.1.0` untuk release v0.1.0 yang terbit sebelum rename; `cdx-wrapper-<versi>` untuk release berikutnya) sebelum menjalankan command setup di bawah. Node.js >=20 tetap wajib. Git hanya diperlukan jika memilih clone dan `cdx update`. ZIP juga bisa dipakai di Linux/macOS; jika izin executable hilang saat diekstrak, jalankan `chmod +x ./cdx` sebelum setup. tar.gz mempertahankan izin executable launcher. Lihat [langkah download di README](../README.md#tanpa-git-download-release).

## Pilihan yang disarankan: wizard

```powershell
.\cdx.cmd setup
```

Pada `[y/N]`, ketik **`y` lalu Enter** untuk menyetujui. Enter saja atau `N` berarti tidak. Untuk instalasi baru, setujui pemasangan Codex bila ditawarkan dan penambahan PATH. Ketika config dibuat/diganti, model lalu effort ditanyakan sebelum akun; Enter memakai `gpt-6.2-sol` dan `medium`.

Runtime default adalah `%USERPROFILE%\.cdx`. Jika folder `accounts` atau `home` sudah ada di runtime, wizard menawarkan adopsi. Setujui dengan `y` untuk melanjutkan, termasuk saat mengulang setup; menolak adopsi membatalkan setup. App/launcher diperbarui, data lama dipakai di tempat. Config yang sudah ada hanya diganti jika kamu menyetujuinya pada pertanyaan terpisah, dengan cadangan terlebih dahulu.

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

Lewati pemasangan jika Codex sudah ada. Pastikan `codex --version` dapat dijalankan sebelum melanjutkan.

### 2. Siapkan aplikasi cdx

```powershell
.\cdx.cmd setup --manual
```

Mode ini menyalin app/launcher ke `%USERPROFILE%\.cdx`, menyiapkan folder/state, dan membuat config dari template jika belum ada. Default model `gpt-6.2-sol`, effort `medium`; config yang sudah ada dipertahankan. Tidak ada pemasangan Codex, pertanyaan adopsi/model/effort/key, perubahan PATH, atau doctor otomatis.

### 3. Simpan key lewat prompt tersembunyi

```powershell
& "$env:USERPROFILE\.cdx\bin\cdx.cmd" login sailox
```

Masukkan key sendiri pada `API key Xingchi (input tersembunyi): `, lalu Enter. Karakter maupun tanda bintang tidak tampil; itu normal. Pada instalasi baru, akun pertama otomatis aktif. Mengganti key pada nama yang sudah ada perlu persetujuan; jika sudah ada akun aktif, login menanyakan apakah akun yang disimpan ingin dijadikan aktif. Lihat [aturan login](../README.md#akun-dan-dua-terminal).

### 4. Tambahkan folder bin ke User PATH bila diinginkan

Kamu bisa terus memakai launcher dengan path lengkap. Untuk cukup mengetik `cdx`, jalankan command PowerShell berikut. Command ini mempertahankan entri PATH lain, membuang duplikat lokasi bin cdx, lalu menambahkan satu entri pada **User PATH**:

```powershell
$cdxBin = Join-Path $env:USERPROFILE '.cdx\bin'
$userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
$parts = @($userPath -split ';' | Where-Object { $_ -and $_.Trim('"').Replace('/', '\').TrimEnd('\') -ine $cdxBin.Replace('/', '\').TrimEnd('\') })
[Environment]::SetEnvironmentVariable('Path', (($parts + $cdxBin) -join ';'), 'User')
```

Alternatifnya, ulangi `.\cdx.cmd setup` dari folder clone/hasil ekstrak, setujui adopsi, pertahankan config, dan setujui penambahan PATH. Perubahan ini tidak mengubah PATH terminal yang sedang terbuka.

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

**Instalasi ZIP/arsip tidak bisa update otomatis** dan `cdx update` akan menolak. Download release baru dari [GitHub Releases](https://github.com/Etherveo/cdx-wrapper/releases), ekstrak ke folder baru, lalu jalankan setup lagi dari sana dengan command yang sama. Gunakan runtime yang sama dan tolak penggantian config agar akun, config, sesi, dan akun aktif dipertahankan. Di Windows, setujui adopsi instalasi agar setup berlanjut.

Untuk jalur Git, `cdx update` memerlukan clone sumber yang ada dan bersih. Setelah konfirmasi, update menjalankan `git pull --ff-only` lalu mengganti app saja; config, akun, sesi, dan launcher dipertahankan. Codex asli diperbarui terpisah melalui npm.

`cdx uninstall` meminta konfirmasi pelepasan app/bin/User PATH. Data disimpan kecuali kamu menyetujui penghapusan akun/config/sesi dan mengetik persis `HAPUS DATA`. Teks yang berbeda membatalkan seluruh uninstall. Instalasi Codex global dan clone sumber tidak dihapus.

Jika app/bin dikunci proses lain atau antivirus, tutup proses cdx lain lalu ikuti petunjuk untuk menghapus hanya folder app/bin yang disebutkan. Tidak ada penghapusan tertunda di background. Untuk melepas entri User PATH secara manual, gunakan:

```powershell
$cdxBin = Join-Path $env:USERPROFILE '.cdx\bin'
$userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
$parts = @($userPath -split ';' | Where-Object { $_ -and $_.Trim('"').Replace('/', '\').TrimEnd('\') -ine $cdxBin.Replace('/', '\').TrimEnd('\') })
[Environment]::SetEnvironmentVariable('Path', ($parts -join ';'), 'User')
```

Buka terminal baru setelah perubahan PATH/uninstall. Detail tambahan ada di [troubleshooting](troubleshooting.md).

CI Windows pada Node 20 dan 24 sudah lulus, tetapi dukungan Windows belum diuji langsung pada perangkat asli.
