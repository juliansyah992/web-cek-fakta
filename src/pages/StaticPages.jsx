import { Link } from 'react-router-dom';
import { BookOpen, FileSearch, HeartHandshake, Home, Scale, ShieldCheck, Target, Users } from 'lucide-react';
import { Breadcrumb, EmptyState, Reveal, Seo } from '../components/common/ui.jsx';

export function About() {
  const values = [
    { icon: Target, title: 'Misi Kami', text: 'Membantu masyarakat memeriksa kebenaran informasi sebelum mempercayai dan meneruskannya, serta meningkatkan literasi digital di semua kalangan.' },
    { icon: Scale, title: 'Prinsip Penilaian', text: 'Kami membedakan fakta yang dapat diuji dari opini, prediksi, dan satire. Bila bukti belum cukup, status yang jujur adalah Belum Terverifikasi — bukan vonis terburu-buru.' },
    { icon: ShieldCheck, title: 'Transparansi', text: 'Mode demonstrasi ini memakai simulasi berbasis aturan yang dijelaskan terbuka. Referensi selalu menunjuk sumber resmi, bukan karangan.' },
    { icon: Users, title: 'Untuk Semua', text: 'Pelajar, mahasiswa, masyarakat umum, dan peneliti informasi — siapa pun yang menerima pesan berantai setiap hari.' },
  ];
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Seo title="Tentang Kami" description="Tentang CekFakta: platform pemeriksaan fakta dan literasi digital. Periksa Sebelum Percaya." />
      <Breadcrumb items={[{ label: 'Beranda', to: '/' }, { label: 'Tentang Kami' }]} />
      <div className="text-center">
        <span className="chip bg-blue-50 text-primary ring-blue-200 dark:bg-blue-500/10 dark:ring-blue-500/30">
          <HeartHandshake className="h-3.5 w-3.5" /> Tentang CekFakta
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Periksa <span className="gradient-text">Sebelum Percaya</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-slate-500 dark:text-slate-400">
          CekFakta adalah platform pemeriksaan fakta, identifikasi hoaks, dan edukasi
          literasi digital. Kami membantu Anda memeriksa klaim dari WhatsApp, Instagram,
          TikTok, Facebook, dan media lainnya — lengkap dengan referensi tepercaya dan
          penjelasan yang mudah dipahami.
        </p>
      </div>
      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        {values.map((value, i) => (
          <Reveal key={value.title} delay={i * 0.08}>
            <div className="card h-full p-6 transition hover:-translate-y-1 hover:shadow-lift">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-primary dark:bg-blue-500/10">
                <value.icon className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-bold">{value.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{value.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-10">
        <div className="rounded-[2rem] bg-navy p-8 text-center text-white sm:p-10">
          <h2 className="text-2xl font-extrabold">Mulai dari Satu Pemeriksaan</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-300">
            Setiap hoaks yang berhenti di Anda adalah puluhan orang yang terlindungi.
            Periksa klaim pertama Anda sekarang, atau perdalam lewat artikel edukasi.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Link to="/cek-fakta" className="btn-primary"><FileSearch className="h-4 w-4" /> Periksa Klaim</Link>
            <Link to="/edukasi" className="btn-secondary !bg-white/10 !text-white ring-white/30 hover:!bg-white/20">
              <BookOpen className="h-4 w-4" /> Baca Edukasi
            </Link>
          </div>
        </div>
      </Reveal>
    </div>
  );
}

function LegalPage({ title, description, sections }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Seo title={title} description={description} />
      <Breadcrumb items={[{ label: 'Beranda', to: '/' }, { label: title }]} />
      <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
      <p className="mt-2 text-sm text-slate-400">Terakhir diperbarui: 1 Januari 2026 · Berlaku untuk aplikasi CekFakta mode demonstrasi dan pengembangannya.</p>
      <div className="card mt-7 space-y-7 p-6 sm:p-9">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-lg font-extrabold">{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">{paragraph}</p>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}

export function Privacy() {
  return (
    <LegalPage
      title="Kebijakan Privasi"
      description="Bagaimana CekFakta mengelola data pengguna pada mode demonstrasi dan rencana produksi Firebase."
      sections={[
        {
          heading: '1. Data yang Kami Kelola',
          paragraphs: [
            'Pada mode demonstrasi (Mock Mode), seluruh data — akun, riwayat pemeriksaan, bookmark, feedback, dan skor kuis — disimpan hanya di localStorage browser Anda dan tidak dikirim ke server mana pun.',
            'Kata sandi akun demo tidak disimpan apa adanya; aplikasi menyimpan hasil hash simulasi. Ini bukan mekanisme keamanan produksi.',
          ],
        },
        {
          heading: '2. Rencana Produksi dengan Firebase',
          paragraphs: [
            'Pada mode produksi, autentikasi dikelola Firebase Authentication dan data disimpan di Cloud Firestore dengan Security Rules: pengguna hanya dapat mengakses data miliknya, sedangkan admin memiliki akses terbatas sesuai perannya.',
            'Kata sandi tidak pernah disimpan di Firestore. Konfigurasi web Firebase bersifat publik; perlindungan dilakukan melalui aturan akses, bukan menyembunyikan kunci.',
          ],
        },
        {
          heading: '3. Penggunaan Data',
          paragraphs: [
            'Data pemeriksaan digunakan untuk menampilkan riwayat pribadi, statistik agregat, dan peningkatan layanan. Kami tidak menjual data pribadi kepada pihak ketiga.',
            'Klaim yang Anda periksa dapat memuat informasi pribadi pihak lain; hindari memasukkan data sensitif seperti nomor identitas, kata sandi, atau kode OTP.',
          ],
        },
        {
          heading: '4. Hak Anda',
          paragraphs: [
            'Anda dapat menghapus riwayat pemeriksaan dan bookmark kapan saja dari halaman Riwayat dan Bookmark. Menghapus data situs dari browser akan menghapus seluruh data mode demonstrasi.',
          ],
        },
      ]}
    />
  );
}

export function Terms() {
  return (
    <LegalPage
      title="Syarat Penggunaan"
      description="Syarat penggunaan aplikasi CekFakta, termasuk batasan hasil analisis simulasi."
      sections={[
        {
          heading: '1. Layanan',
          paragraphs: [
            'CekFakta menyediakan bantuan awal pemeriksaan informasi dan materi edukasi literasi digital. Layanan ini bukan pengganti penilaian jurnalis pemeriksa fakta, tenaga medis, atau lembaga resmi.',
          ],
        },
        {
          heading: '2. Batasan Hasil Analisis',
          paragraphs: [
            'Hasil analisis otomatis merupakan bantuan awal dalam pemeriksaan informasi dan tidak dapat dianggap sebagai kebenaran mutlak tanpa bukti serta sumber pembanding yang dapat diverifikasi.',
            'Pada mode demonstrasi, analisis dilakukan oleh simulasi berbasis aturan transparan, bukan AI sungguhan. Status Belum Terverifikasi berarti bukti belum cukup, bukan berarti klaim salah.',
          ],
        },
        {
          heading: '3. Penggunaan yang Dilarang',
          paragraphs: [
            'Dilarang menggunakan aplikasi untuk menyebarkan hoaks, menipu, mengakses data pengguna lain, atau mengganggu layanan. Akun demo hanya untuk keperluan pengujian.',
          ],
        },
        {
          heading: '4. Perubahan Layanan',
          paragraphs: [
            'Fitur dan kebijakan dapat berubah seiring pengembangan menuju integrasi Firebase dan layanan AI sungguhan. Perubahan penting akan diumumkan melalui aplikasi.',
          ],
        },
      ]}
    />
  );
}

export function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <Seo title="Halaman Tidak Ditemukan" />
      <p className="text-center text-7xl font-extrabold tracking-tight text-slate-200 dark:text-slate-800">404</p>
      <div className="mt-4">
        <EmptyState
          icon={Home}
          title="Halaman tidak ditemukan"
          description="Tautan yang Anda buka mungkin salah ketik atau halamannya sudah dipindahkan. Periksa sebelum percaya — termasuk tautan ini."
          action={(
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/" className="btn-primary">Kembali ke Beranda</Link>
              <Link to="/cek-fakta" className="btn-secondary">Periksa Klaim</Link>
            </div>
          )}
        />
      </div>
    </div>
  );
}
