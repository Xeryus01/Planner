# Perencana

Aplikasi HTML, CSS, dan JavaScript tanpa framework. Di Vercel, API serverless membaca dan menyimpan data bersama ke file `data.json` di repository GitHub. Semua perangkat yang membuka aplikasi memakai file yang sama.

## Deploy ke Vercel

Aplikasi langsung jalan tanpa pengaturan tambahan. Yang dibutuhkan hanya `GITHUB_TOKEN` di Vercel (fine-grained token repository ini, izin **Contents: Read and write**).

- **Kata sandi bawaan: `28122025`.** Semua perangkat otomatis memakainya untuk membuka dan mengenkripsi data, tanpa layar kata sandi.
- Opsional, bila ingin lebih aman: atur `SYNC_PASSWORD` di Vercel, lalu masukkan nilai yang sama di menu **Sinkronisasi** di setiap perangkat. Semua perangkat harus memakai kata sandi yang sama, karena kata sandi ini juga kunci enkripsi.
- Opsional: `GITHUB_OWNER`, `GITHUB_REPO`, `GITHUB_BRANCH` (kode, default `main`), `GITHUB_DATA_BRANCH` (data, default `data`).

## Cara data disimpan

- **Branch `data`.** `data.json` dan foto (`images/*.json`) disimpan di branch `data`, bukan `main`. Branch dibuat otomatis dari `main` pada penyimpanan pertama. `vercel.json` mematikan deploy untuk branch ini, jadi mencentang item tidak lagi memicu deploy.
- **Enkripsi dari kata sandi.** Data dan foto dienkripsi di perangkat (AES-GCM, kunci PBKDF2 310 ribu putaran dari kata sandi, garam acak). Baca dan tulis API sama-sama memerlukan kata sandi. Selama kata sandi bawaan `28122025` dipakai, siapa pun yang membaca kode ini bisa membuka data; ganti kata sandi atau jadikan repository private bila datanya sensitif.
- **Migrasi otomatis.** Data lama (format v1 dengan kunci tetap di `config.js` lama) dibaca sekali dari `main`, lalu disimpan ulang sebagai v2 di branch `data`.
- **Penggabungan per item.** Setiap bagian, hari, item, dan kegiatan punya stempel waktu sendiri; penghapusan dicatat. Dua perangkat yang mengubah item berbeda pada rencana yang sama sama-sama selamat. Penulisan memakai `sha` file sehingga tidak menimpa perubahan perangkat lain.
- **Status buka/tutup bagian** hanya disimpan di perangkat masing-masing.

### Penting soal data lama

Riwayat git `main` masih memuat `data.json` lama (v1) dan `data - Backup.json`, yang bisa dibuka dengan kunci lama yang dulu ada di `config.js`. Menghapus file tidak menghapus riwayat. Supaya data lama benar-benar tertutup, **jadikan repository ini private** (Settings → General → Danger Zone → Change visibility). Setelah migrasi berjalan, `data.json` di `main` boleh dihapus.

## Detail rencana (opsional)

Setiap item checklist dan kegiatan jadwal punya tombol detail di ujung kanan barisnya:
- **Foto**: diperkecil (maks 1280 px) dan dienkripsi di perangkat, disimpan di branch `data`, di-cache di perangkat (IndexedDB) supaya tetap tampil saat luring.
- **Keterangan**, **lokasi** (tombol *Buka di Google Maps*), dan **tautan**.
- **Pratinjau tautan otomatis**: `api/preview.js` membuka halaman yang ditempel dan mengambil judul, ringkasan, nama situs, dan gambarnya. Hanya alamat publik http/https; alamat lokal/privat ditolak, batas waktu 6 detik.
- **Cari di web**: membuka pencarian Google untuk item itu.

Rencana juga bisa diberi **foto sampul** (mode Ubah → Tampilan lembar), tampil seperti kalender foto.

## Tampilan "kalender sobek"

Setiap rencana tampil sebagai lembar kalender dinding: pita penjilid berlubang dengan warna rencana, angka besar untuk hitung mundur, tanggal dengan hari dan pasaran Jawa (Legi, Pahing, Pon, Wage, Kliwon), dan merah untuk hari Minggu. Sekali sehari, saat angka hitung mundur berganti, lembar kemarin tersobek (dimatikan bila perangkat meminta gerak dikurangi). Huruf Archivo disertakan di `fonts/` (lisensi OFL). Konteks produk ada di `PRODUCT.md`.

## Riwayat perubahan

**28 November 2026 (2)** — Tampilan baru "kalender sobek"; enkripsi dari kata sandi keluarga dan layar buka kunci; data di branch `data`; penggabungan per item; detail item opsional (foto, keterangan, lokasi, tautan dengan pratinjau otomatis) dan foto sampul; `config.js` dan `data - Backup.json` dihapus dari repo.

**28 November 2026 (1)** — Sinkron tidak lagi menimpa perangkat lain (sha dasar + 409); satu sinkronisasi sekaligus; tanggal lokal (Tambah hari tidak lagi menggandakan tanggal di WIB); status Luring/Perlu kata sandi; catatan item; duplikat rencana; kosongkan centang; impor data terenkripsi; PWA.
