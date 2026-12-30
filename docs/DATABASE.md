# Dokumentasi Database CekFakta

Aplikasi berjalan dalam dua mode:

| Mode | Penyimpanan | Keterangan |
| --- | --- | --- |
| **Mock Mode** (default) | `localStorage` browser | Seluruh fitur berfungsi tanpa API key. Data hanya ada di perangkat pengguna. |
| **Firebase Mode** | Firebase Authentication + Cloud Firestore | Untuk produksi multi-perangkat. Aktifkan lewat `.env` (lihat README). |

Antarmuka `MockDatabaseService` (`src/services/db.js`) sengaja menyerupai Firestore
(`list / get / insert / update / remove` per koleksi) agar migrasi tidak memerlukan
penulisan ulang halaman dan komponen — cukup mengganti implementasi service.

## Koleksi

### 1. `users`
| Field | Tipe | Fungsi |
| --- | --- | --- |
| `id` | string | ID pengguna (di Firestore: UID Firebase Auth) |
| `name` | string | Nama lengkap |
| `email` | string | Email unik |
| `passwordHash` | string | **Hanya Mock Mode.** Di produksi kata sandi dikelola Firebase Auth dan tidak disimpan di Firestore |
| `role` | `'user' \| 'admin'` | Hak akses (role-based access) |
| `avatarColor` | string (hex) | Warna avatar inisial |
| `createdAt` | string ISO / Timestamp | Tanggal bergabung |

### 2. `checks` (riwayat pemeriksaan)
| Field | Tipe | Fungsi |
| --- | --- | --- |
| `id` | string | ID pemeriksaan |
| `userId` | string | Pemilik riwayat (`guest` untuk tamu di Mock Mode). Relasi → `users.id` |
| `claim` | string | Teks klaim yang diperiksa (tersanitasi) |
| `source` | string | WhatsApp / Instagram / TikTok / Facebook / Website / Lainnya |
| `status` | `TERVERIFIKASI \| TIDAK_AKURAT \| BELUM_TERVERIFIKASI` | Hasil penilaian |
| `confidence` | number 0–100 | Tingkat keyakinan sistem berbasis bukti |
| `confidenceFactors` | string[] | Faktor perhitungan confidence (transparansi) |
| `keywords` | string[] | Kata kunci hasil ekstraksi |
| `claimType` | string | Klaim faktual / Opini / Prediksi / Satire |
| `entities`, `locations`, `dates` | string[] | Entitas, lokasi, tanggal terdeteksi |
| `redFlags` | string[] | Tanda bahaya gaya bahasa |
| `summary`, `reasoning[]`, `advice[]` | string / string[] | Ringkasan, alasan status, saran verifikasi |
| `supporting`, `refuting`, `references` | object[] | Salinan referensi terkait beserta `relation` (Mendukung/Membantah/Sumber pemeriksaan lanjutan) |
| `matchedTopic` | string \| null | Topik basis pengetahuan yang cocok |
| `isSimulation` | boolean | Penanda hasil simulasi |
| `disclaimer` | string | Disclaimer hasil analisis |
| `createdAt` | string ISO / Timestamp | Tanggal pemeriksaan |

### 3. `articles`
`id`, `title`, `category` (5 kategori literasi), `author`, `description`,
`body` (string[] per paragraf), `publishedAt`, `readingMinutes`,
`gradient` + `icon` (visual kartu), `featured` (boolean).

### 4. `references`
`id`, `name` (media/lembaga), `title`, `url` (URL resmi asli), `publishedAt`
(string \| null), `summary`, `credibility` (0–100), `category`.

### 5. `feedback`
`id`, `checkId` (relasi → `checks.id`), `userId`, `rating` (1–5), `message`, `createdAt`.

### 6. `bookmarks`
`id`, `userId`, `type` (`'article' \| 'check'`), `refId` (relasi ke artikel/pemeriksaan), `createdAt`.

### 7. `notifications`
`id`, `userId`, `title`, `message`, `read` (boolean), `createdAt`.

### 8. `activity_logs`
`id`, `userId`, `action`, `createdAt`. Dibaca admin untuk audit.

### 9. `quiz_scores`
`id`, `userId`, `score`, `total`, `createdAt`.

## Hak Akses (ringkasan)

- Pengguna hanya membaca/mengubah data miliknya (`checks`, `bookmarks`, `notifications`, `quiz_scores`, profil).
- Artikel dan referensi dapat dibaca publik; hanya admin yang menulis (CRUD).
- Feedback dibuat pengguna; dikelola admin.
- Activity logs hanya dibaca admin.
- Implementasi produksi: `firestore.rules` di root proyek.

## Migrasi localStorage → Firestore

1. Buat proyek Firebase, aktifkan Authentication (Email/Password) dan Cloud Firestore.
2. Salin `.env.example` menjadi `.env`, isi konfigurasi, set `VITE_DATA_MODE=firebase`.
3. Deploy `firestore.rules` (`firebase deploy --only firestore:rules`).
4. Ganti implementasi `MockDatabaseService` dan `AuthService` dengan pemanggilan
   Firestore/Auth — tanda tangan fungsi service lain (`CheckService`, `ArticleService`, dst.)
   tetap sama sehingga halaman tidak berubah.
5. Seed koleksi `articles` dan `references` dari `src/data/seed.js`.
6. Tetapkan admin pertama: buat akun, lalu set `role: 'admin'` pada dokumen
   `users/{uid}` lewat Firebase Console (atau custom claim `admin: true`).
