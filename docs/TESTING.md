# Dokumentasi Testing CekFakta

## Menjalankan test otomatis

```bash
npm install
npm test          # Vitest + React Testing Library (sekali jalan)
npm run test:watch
npm run build     # memastikan tidak ada error build
npm run dev       # uji manual di http://localhost:5173
```

## Cakupan test otomatis

`src/__tests__/services.test.js` — logika layanan:
- Login demo user & demo admin, penolakan kata sandi salah.
- Register pengguna baru, penolakan email ganda dan input tidak valid.
- Validasi klaim (kosong / terlalu pendek).
- Klaim valid terdokumentasi → **Terverifikasi**; hoaks terdokumentasi → **Tidak Akurat**;
  klaim tak dikenal → **Belum Terverifikasi** (tanpa vonis dari kata tertentu).
- Ekstraksi kata kunci dan deteksi opini.
- Riwayat terisolasi per pengguna.
- Bookmark toggle, CRUD artikel, CRUD referensi, feedback (rating terbatasi 1–5).

`src/__tests__/app.test.jsx` — antarmuka:
- Beranda (headline + pemeriksaan cepat), halaman Cek Fakta (contoh klaim + pilihan sumber).
- Validasi form menolak klaim kosong.
- Tombol akun demo di halaman login.
- Protected route: tamu dialihkan dari `/riwayat` ke login.
- Role-based access: pengguna biasa tidak bisa membuka `/admin`; admin bisa.
- Halaman edukasi + filter kategori, halaman 404.

## Skenario Black Box Testing (manual)

| No | Fitur | Langkah | Hasil yang diharapkan |
| --- | --- | --- | --- |
| 1 | Login demo user | Klik “Gunakan Akun Demo User” | Masuk sebagai Pengguna Demo, diarahkan ke Cek Fakta |
| 2 | Login demo admin | Klik “Gunakan Akun Demo Admin” | Masuk dan diarahkan ke Dashboard Admin |
| 3 | Login salah | Isi email demo + kata sandi acak | Muncul pesan kesalahan, tidak masuk |
| 4 | Register | Isi form valid + setujui privasi | Akun dibuat dan langsung masuk |
| 5 | Register tidak valid | Kata sandi < 8 / konfirmasi beda | Muncul pesan validasi yang spesifik |
| 6 | Protected route | Buka `/riwayat` sebagai tamu | Dialihkan ke halaman login |
| 7 | Cek klaim hoaks | Pakai contoh hoaks → Periksa | Animasi 6 tahap, hasil **Tidak Akurat** + referensi pembantah |
| 8 | Cek klaim valid | Pakai contoh valid → Periksa | Hasil **Terverifikasi** + referensi pendukung |
| 9 | Cek klaim belum jelas | Pakai contoh belum jelas → Periksa | Hasil **Belum Terverifikasi** + saran pemeriksaan lanjutan |
| 10 | Hasil analisis | Buka halaman hasil | Status, confidence meter, kata kunci, alasan, bukti, referensi, disclaimer tampil |
| 11 | Bookmark & share | Bookmark hasil, salin hasil/tautan, bagikan WhatsApp | Toast konfirmasi; bookmark muncul di halaman Bookmark |
| 12 | Ekspor PDF | Klik “Ekspor PDF” di hasil | File PDF laporan terunduh |
| 13 | Feedback | Beri rating + pesan → kirim | Konfirmasi terkirim; tampil di admin tab Feedback |
| 14 | Periksa ulang | Klik “Periksa Ulang” | Perbandingan status lama vs baru tampil |
| 15 | Riwayat | Login → periksa klaim → buka Riwayat | Riwayat tampil; search/filter/pagination bekerja; hapus meminta konfirmasi |
| 16 | Isolasi data | Login akun A, catat riwayat; login akun B | Riwayat B tidak memuat data A |
| 17 | Edukasi | Search + filter kategori + pagination | Artikel terfilter dengan benar |
| 18 | Detail artikel | Buka artikel, simpan, bagikan | Isi, penulis, tanggal, artikel terkait tampil |
| 19 | Kuis | Jawab 8 soal | Skor, penjelasan tiap jawaban, evaluasi akhir, riwayat skor (bila login) |
| 20 | Profil | Edit nama, logout | Nama berubah di navbar; logout mengakhiri sesi |
| 21 | Admin CRUD artikel | Tambah → edit → hapus artikel | Perubahan tampil di halaman Edukasi; hapus meminta konfirmasi |
| 22 | Admin CRUD referensi | Tambah referensi URL tidak valid | Ditolak dengan pesan validasi |
| 23 | Admin data | Buka tab Pengguna/Pemeriksaan/Feedback/Logs | Data tampil dengan search, filter, pagination |
| 24 | Export laporan | Klik Export JSON/CSV di admin | File laporan terunduh |
| 25 | Dark mode | Klik ikon bulan/matahari | Tema berganti dan tersimpan setelah reload |
| 26 | Responsif | Buka di lebar ponsel (±375px) | Drawer navigasi bekerja; tidak ada teks terpotong/komponen bertumpuk |
| 27 | 404 | Buka `/halaman-ngawur` | Halaman 404 dengan tautan kembali |
| 28 | Notifikasi | Selesaikan pemeriksaan saat login | Lonceng menampilkan notifikasi pemeriksaan selesai |

## Checklist kualitas

- [ ] `npm run build` berhasil tanpa error.
- [ ] `npm test` seluruhnya lulus.
- [ ] Semua rute dapat dibuka; tidak ada tombol tanpa fungsi.
- [ ] Tidak ada referensi palsu; semua URL referensi dapat dibuka.
- [ ] Hasil simulasi selalu diberi label demonstrasi + disclaimer.
