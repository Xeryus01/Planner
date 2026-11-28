# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Pengguna awal: Fadil (developer di BPS Provinsi Kepulauan Bangka Belitung) dan keluarganya, memakai aplikasi terutama dari HP, sesekali dari laptop, di beberapa perangkat sekaligus. Rencana ke depan: setelah aplikasi matang dan aman, dibuka untuk publik dan dimonetisasi.

Pekerjaan yang dilakukan: menyiapkan dan menuntaskan hal-hal yang punya tanggal dan banyak langkah kecil, yaitu perjalanan/liburan (checklist bawaan + jadwal per hari), pekerjaan kantor (tugas, pelatihan, laporan), dan acara keluarga (ulang tahun, kunjungan, belanja).

## Product Purpose

"Satu tempat untuk hal-hal yang ingin Anda tuntaskan." Setiap rencana punya checklist per bagian dan jadwal per hari, hitung mundur ke tanggal mulai, dan progres. Berhasil bila pengguna membuka aplikasi, langsung tahu langkah berikutnya, mencentangnya, dan perubahannya muncul di semua perangkat keluarga.

## Positioning

Planner pribadi yang menggabungkan checklist dan jadwal hari demi hari dalam satu rencana bertanggal, berbahasa Indonesia, tanpa akun pihak ketiga, data tersinkron lewat repositori GitHub milik sendiri dan dienkripsi di perangkat.

## Operating Context

- Dibuka di HP saat bersiap (mengepak barang, di bandara, di kantor), sering satu tangan, kadang tanpa sinyal.
- Dipakai bergantian oleh beberapa anggota keluarga pada rencana yang sama.
- Template bawaan: liburan, pekerjaan, acara, kosong.

## Capabilities and Constraints

- Statis (HTML/CSS/JS tanpa framework atau build step) di Vercel, satu fungsi `api/data.js` yang membaca/menulis `data.json` di GitHub.
- Data tersimpan lokal (localStorage) dan tersinkron; harus tetap jalan tanpa koneksi (PWA).
- Fitur: rencana dengan judul, catatan, tanggal mulai/selesai, warna, gaya sampul, emoji; bagian checklist dengan item dan catatan; jadwal per hari dengan waktu; urut ulang dengan seret; duplikat; kosongkan centang; sembunyikan yang selesai; ekspor/impor JSON.
- Belum diputuskan: model monetisasi, akun multi-pengguna, berbagi rencana ke orang di luar keluarga.

## Brand Commitments

- Nama: "Perencana". Bahasa antarmuka: Indonesia, sapaan "Anda".
- Tagline yang ada: "Satu tempat untuk hal-hal yang ingin Anda tuntaskan."

## Evidence on Hand

Belum ada testimoni, jumlah pengguna, atau ulasan. Jangan mengarang angka, testimoni, atau klaim pengguna.

## Product Principles

1. Langkah berikutnya selalu terlihat tanpa harus mencari.
2. Data keluarga adalah milik keluarga: terenkripsi, tidak pernah hilang karena dua perangkat menyimpan bersamaan.
3. Cepat dan bisa dipakai satu tangan di HP, termasuk saat luring.
4. Siap tumbuh ke publik: tidak ada jalan pintas keamanan yang harus dibongkar nanti.

## Accessibility & Inclusion

Target WCAG 2.2 AA: kontras teks, target sentuh minimal 44px, navigasi keyboard dan pembaca layar, menghormati `prefers-reduced-motion` dan mode gelap.
