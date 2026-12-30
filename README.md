# CekFakta — Periksa Sebelum Percaya

Platform **pemeriksaan fakta, identifikasi hoaks, dan edukasi literasi digital**.
Pengguna dapat memeriksa klaim dari WhatsApp, Instagram, TikTok, Facebook, dan media
lainnya, melihat referensi tepercaya, menyimpan riwayat & bookmark, membaca artikel
edukasi, mengikuti kuis literasi, dan (sebagai admin) mengelola seluruh konten.

> **Transparansi:** versi ini berjalan dalam **Mock Mode** — analisis fakta adalah
> **simulasi berbasis aturan transparan**, bukan AI sungguhan dan bukan verifikasi
> faktual oleh jurnalis. Status *Terverifikasi/Tidak Akurat* hanya diberikan bila klaim
> cocok kuat dengan basis pengetahuan demonstrasi berreferensi resmi; klaim lain
> berstatus *Belum Terverifikasi*. Referensi selalu menunjuk halaman resmi lembaga
> tepercaya (URL asli), bukan artikel karangan. Arsitektur siap dihubungkan ke
> Firebase dan layanan AI sungguhan.

---

## Fitur Aplikasi

### Pengguna
- **Beranda** — hero + pemeriksaan cepat, statistik dari data aplikasi (berlabel demonstrasi),
  cara kerja, fitur utama, artikel terbaru, tips mengenali hoaks, CTA.
- **Cek Fakta** (`/cek-fakta`) — textarea dengan validasi & character counter, tombol
  tempel/hapus, contoh klaim (hoaks/valid/belum jelas), pilihan sumber informasi,
  animasi pemindaian 6 tahap (Validating Text → Generating Results) dengan radar,
  progress bar, dan persentase.
- **Hasil Analisis** (`/hasil/:id`) — status berwarna (emerald/rose/amber), confidence
  meter animasi, kata kunci, entitas/tanggal/lokasi terdeteksi, ringkasan, alasan status,
  bukti pendukung & pembantah, saran verifikasi, referensi (nama, judul, URL, tanggal,
  ringkasan, hubungan dengan klaim, skor kredibilitas), bookmark, salin hasil, bagikan
  WhatsApp, salin tautan, **ekspor PDF**, feedback berbintang, periksa ulang + perbandingan,
  dan disclaimer.
- **Edukasi** (`/edukasi`, `/edukasi/:id`) — 12 artikel dalam 5 kategori, featured article,
  search, filter kategori, pagination, bookmark, artikel terkait, bagikan.
- **Riwayat** (`/riwayat`) — khusus pemilik akun: search, filter status, pagination,
  hapus satu/semua dengan konfirmasi modal.
- **Bookmark** (`/bookmark`) — hasil pemeriksaan dan artikel tersimpan.
- **Kuis Literasi** (`/kuis`) — 8 soal pilihan ganda, skor otomatis, penjelasan jawaban,
  evaluasi akhir, riwayat skor.
- **Profil** (`/profil`) — avatar inisial, nama, email, tanggal bergabung, statistik,
  aktivitas terakhir, edit profil, logout.
- **Autentikasi** (`/login`, `/register`) — validasi lengkap, show/hide password,
  remember me, persetujuan privasi, tombol sosial simulasi (Google/Facebook/Apple),
  tombol akun demo.
- **Lainnya** — dark/light mode, sticky glass navbar + mobile drawer, notifikasi,
  toast, modal konfirmasi, breadcrumb, skeleton loading, empty/error state,
  halaman Tentang, Kebijakan Privasi, Syarat Penggunaan, dan 404.

### Admin (`/admin`, khusus role admin)
- Ringkasan: total pengguna, pemeriksaan, terverifikasi, tidak akurat, belum
  terverifikasi, rata-rata rating feedback.
- Grafik aktivitas 7 hari (bar chart) dan distribusi status (pie chart) — Recharts.
- Kategori sumber klaim dan **export laporan JSON/CSV**.
- **CRUD artikel edukasi** dan **CRUD referensi** (modal form + konfirmasi hapus).
- Daftar pengguna, pemeriksaan (search + filter status + hapus), feedback, activity logs —
  semuanya dengan search dan pagination.

### Mesin Analisis (simulasi)
`FactCheckingService` + `AIAnalysisService` melakukan: pembersihan karakter, ekstraksi
kata kunci, identifikasi klaim utama, deteksi opini/prediksi/satire vs fakta, deteksi
tanggal/lokasi/tokoh, deteksi kemungkinan berita lama, deteksi tanda bahaya
(desakan menyebarkan, klaim absolut, sumber anonim, permintaan OTP), pencocokan
referensi, dan penjelasan hasil. **Confidence score** dihitung dari kekuatan kecocokan
pola, kredibilitas referensi, dan konsistensi antar-referensi — faktornya ditampilkan
ke pengguna, bukan angka acak.

---

## Teknologi

| Area | Teknologi |
| --- | --- |
| Frontend | React 18, Vite 5, JavaScript ES6+ |
| Styling | Tailwind CSS 3 (dark mode class), custom CSS |
| Animasi | Framer Motion (hero, stagger, scroll reveal, scanning, micro-interactions) |
| Ikon | Lucide React |
| Routing | React Router DOM 6 (lazy loading per halaman) |
| Grafik | Recharts |
| PDF | jsPDF (dimuat lazy) |
| SEO | React Helmet Async (title, meta description, Open Graph), favicon |
| Database | localStorage (Mock Mode) → Firebase Auth + Cloud Firestore (siap migrasi) |
| Testing | Vitest + React Testing Library |

Palet: Primary `#1D4ED8`, Secondary `#2563EB`, Navy `#0F172A`, Background `#F8FAFC`,
Border `#E2E8F0`, Success `#10B981`, Danger `#F43F5E`, Warning `#F59E0B`.

---

## Cara Menjalankan

Prasyarat: Node.js 18+ dan npm.

```bash
npm install
npm run dev
```

Buka **http://localhost:5173**.

Perintah lain:

```bash
npm run build     # build produksi ke folder dist/
npm run preview   # pratinjau hasil build
npm test          # menjalankan seluruh test (Vitest)
```

### Akun Demo

| Peran | Email | Kata Sandi |
| --- | --- | --- |
| Pengguna | `user@cekfakta.demo` | `User123!` |
| Admin | `admin@cekfakta.demo` | `Admin123!` |

Di halaman login tersedia tombol **“Gunakan Akun Demo User”** dan
**“Gunakan Akun Demo Admin”** untuk masuk sekali klik.

### Cara Menggunakan

1. Di beranda atau halaman **Cek Fakta**, tempel klaim (atau klik contoh klaim), pilih
   sumbernya, lalu klik **Periksa Sekarang**.
2. Saksikan pemindaian 6 tahap, lalu baca hasil: status, keyakinan, alasan, bukti,
   referensi, dan saran verifikasi lanjutan.
3. Masuk dengan akun demo agar riwayat, bookmark, notifikasi, dan skor kuis tersimpan.
4. Jelajahi **Edukasi** dan **Kuis** untuk meningkatkan literasi digital.
5. Masuk sebagai admin untuk membuka **Dashboard Admin** dan mengelola konten.

---

## Mock Mode

- Mode default. Seluruh data (pengguna, pemeriksaan, artikel, referensi, feedback,
  bookmark, notifikasi, log, skor kuis) disimpan di `localStorage` browser dengan
  kunci `cekfakta_db_v1`; sesi di `cekfakta_session_v1`.
- Semua fitur utama dapat dicoba **tanpa API key apa pun**.
- Autentikasi adalah simulasi: kata sandi di-hash sederhana untuk demo dan
  **bukan keamanan produksi**. Tombol login sosial hanya tampilan.
- Menghapus data situs di browser akan mereset aplikasi ke data awal (seed).
- Data antar-pengguna terisolasi berdasarkan `userId`; riwayat hanya tampil untuk pemiliknya.

## Konfigurasi Firebase (Produksi)

1. Buat proyek di [Firebase Console](https://console.firebase.google.com), aktifkan
   **Authentication → Email/Password** dan **Cloud Firestore**.
2. Daftarkan Web App, salin konfigurasinya.
3. Salin `.env.example` menjadi `.env` lalu isi:

   ```env
   VITE_DATA_MODE=firebase
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```

4. Deploy aturan keamanan: `firebase deploy --only firestore:rules`
   (file `firestore.rules` sudah disediakan).
5. Ganti implementasi `MockDatabaseService`/`AuthService` dengan Firestore/Auth.
   Antarmuka service lain tidak berubah, jadi halaman tidak perlu ditulis ulang.
   Detail skema dan langkah migrasi: [`docs/DATABASE.md`](docs/DATABASE.md).

Catatan keamanan: konfigurasi web Firebase bersifat publik; jangan pernah menaruh
private key/service account di frontend. Kata sandi tidak disimpan di Firestore.

## Menghubungkan AI & Pencarian Berita Sungguhan

Arsitektur layanan terpisah di `src/services/`:

| Service | Peran | Status |
| --- | --- | --- |
| `factChecking.js` | Orkestrasi pemeriksaan + aturan vonis transparan | Simulasi |
| `aiAnalysis.js` | Analisis linguistik (kata kunci, jenis klaim, entitas, red flags) | Aturan; ganti dengan `VITE_AI_API_URL` |
| `newsSearch.js` | Pencarian berita/referensi eksternal | Mock lokal; ganti dengan `VITE_NEWS_API_URL` |
| `sourceCredibility.js` | Skor kredibilitas sumber | Kurasi manual |
| `referenceManagement.js` | CRUD referensi | Lokal/Firestore |
| `auth.js`, `domain.js`, `db.js`, `firebase.js` | Auth, domain, mock DB, konfigurasi Firebase | — |

---

## Struktur Folder

```
cekfakta-web/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── firestore.rules          # contoh Security Rules produksi
├── .env.example
├── docs/
│   ├── DATABASE.md          # skema koleksi, hak akses, migrasi
│   └── TESTING.md           # cakupan test + skenario black box
├── public/
│   ├── icons/favicon.svg
│   └── images/
└── src/
    ├── main.jsx
    ├── App.jsx              # routing + lazy loading + transisi halaman
    ├── assets/
    ├── components/
    │   ├── common/ui.jsx    # badge status, confidence meter, modal, pagination, kartu artikel, dll.
    │   ├── layout/          # Navbar, Footer
    │   ├── forms/ dashboard/ charts/ cards/   # ruang pengembangan komponen
    ├── pages/
    │   ├── Home/ FactCheck/ Result/ Education/ History/
    │   ├── Auth/ Profile/ Admin/ Quiz/
    │   └── StaticPages.jsx  # Tentang, Privasi, Syarat, 404
    ├── context/AppContext.jsx   # auth state, tema, toast, notifikasi
    ├── hooks/
    ├── services/            # fact-checking, AI, auth, DB, Firebase, dll.
    ├── data/seed.js         # artikel, referensi resmi, basis pengetahuan, kuis, akun demo
    ├── utils/               # helpers, ekspor PDF
    ├── routes/ProtectedRoute.jsx
    ├── styles/index.css
    └── __tests__/           # Vitest + React Testing Library
```

## Dokumentasi API (Service Layer)

Semua halaman mengakses data hanya lewat service berikut (siap dipetakan ke Firestore):

- `AuthService`: `register`, `login`, `logout`, `currentUser`, `updateProfile`, `listUsers`.
- `CheckService`: `create` (analisis + simpan), `get`, `listForUser`, `listAll`, `remove`, `removeAllForUser`.
- `ArticleService`: `list`, `get`, `create`, `update`, `remove`.
- `ReferenceManagementService`: `list`, `get`, `create`, `update`, `remove`.
- `FeedbackService`: `create`, `list`, `remove`.
- `BookmarkService`: `listForUser`, `isBookmarked`, `toggle`.
- `QuizService`, `NotificationService`, `StatsService` (`overview`, `activityByDay`, `checksBySource`).
- `FactCheckingService`: `validate(claim)`, `analyze(claim, source)` → objek hasil lengkap.
- `AIAnalysisService`: `cleanText`, `extractKeywords`, `detectClaimType`, `extractEntities/Dates/Locations`, `detectRedFlags`, `analyzeLanguage`.

Skema data lengkap: [`docs/DATABASE.md`](docs/DATABASE.md).
Skenario black box testing: [`docs/TESTING.md`](docs/TESTING.md).

---

## Troubleshooting

| Masalah | Solusi |
| --- | --- |
| `npm install` gagal | Pastikan Node.js 18+ (`node -v`), hapus `node_modules` & `package-lock.json`, lalu ulangi. |
| Port 5173 dipakai | Jalankan `npm run dev -- --port 5174`. |
| Data demo terasa “nyangkut” / ingin reset | Hapus data situs di browser (localStorage), lalu refresh — seed awal dimuat ulang. |
| Riwayat kosong setelah ganti browser | Mock Mode menyimpan data per browser. Masuk dan periksa klaim di browser tersebut, atau aktifkan Firebase. |
| Tombol tempel (paste) tidak bekerja | Browser memblokir akses clipboard; tempel manual dengan Ctrl+V. |
| Login sosial tidak masuk | Memang simulasi tampilan; gunakan email/akun demo atau aktifkan Firebase Auth. |
| Build gagal karena memori | Jalankan `NODE_OPTIONS=--max-old-space-size=4096 npm run build`. |

---

## Lisensi & Catatan

Proyek demonstrasi edukasi. Hasil analisis otomatis merupakan bantuan awal dalam
pemeriksaan informasi dan tidak dapat dianggap sebagai kebenaran mutlak tanpa bukti
serta sumber pembanding yang dapat diverifikasi.
