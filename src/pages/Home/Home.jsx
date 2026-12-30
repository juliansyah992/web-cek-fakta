import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, BadgeCheck, BookOpen, Brain, FileSearch, History, Lightbulb,
  Link2, MessageSquareWarning, Radar, SearchCheck, Share2, ShieldCheck,
  Sparkles, Trophy, XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { ArticleCard, Reveal, Seo, StatusBadge } from '../../components/common/ui.jsx';
import { ArticleService, BookmarkService, StatsService } from '../../services/domain.js';
import { FactCheckingService } from '../../services/factChecking.js';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } };
const item = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } },
};

const HOW_IT_WORKS = [
  { icon: MessageSquareWarning, title: 'Tempel Klaim', text: 'Salin pesan dari WhatsApp, Instagram, TikTok, Facebook, atau situs mana pun.' },
  { icon: Radar, title: 'Analisis Otomatis', text: 'Sistem membersihkan teks, mengekstrak kata kunci, dan mengidentifikasi klaim utama.' },
  { icon: Link2, title: 'Cocokkan Referensi', text: 'Klaim dibandingkan dengan basis pengetahuan dan sumber tepercaya.' },
  { icon: BadgeCheck, title: 'Pahami Hasilnya', text: 'Dapatkan status, tingkat keyakinan, alasan, dan saran verifikasi lanjutan.' },
];

const FEATURES = [
  { icon: FileSearch, title: 'Pemeriksaan Klaim', text: 'Analisis klaim dari berbagai platform dengan alur pemindaian enam tahap.' },
  { icon: BookOpen, title: 'Edukasi Literasi Digital', text: 'Artikel praktis mengenali hoaks, memeriksa sumber, dan menjaga privasi.' },
  { icon: History, title: 'Riwayat Pribadi', text: 'Semua pemeriksaan tersimpan aman di akun Anda dan dapat dibuka kembali.' },
  { icon: Trophy, title: 'Kuis Literasi', text: 'Uji kemampuan Anda mengenali hoaks dengan kuis interaktif dan pembahasan.' },
  { icon: Share2, title: 'Bagikan & Ekspor', text: 'Bagikan hasil ke WhatsApp, salin tautan, atau unduh laporan PDF.' },
  { icon: Brain, title: 'Siap AI & Firebase', text: 'Arsitektur modular siap dihubungkan ke AI sungguhan dan Cloud Firestore.' },
];

const TIPS = [
  'Berhenti sejenak sebelum meneruskan — emosi adalah bahan bakar hoaks.',
  'Periksa sumbernya: siapa yang pertama kali menyampaikan klaim ini?',
  'Cari pemberitaan yang sama di media tepercaya yang independen.',
  'Perhatikan tanggal dan konteks asli foto atau video.',
  'Waspadai janji instan: sembuh cepat, hadiah besar, kaya mendadak.',
  'Jangan pernah membagikan kode OTP, PIN, atau kata sandi kepada siapa pun.',
];

export default function Home() {
  const navigate = useNavigate();
  const { user, toast } = useApp();
  const [quickClaim, setQuickClaim] = useState('');
  const [error, setError] = useState('');
  const [bookmarkTick, setBookmarkTick] = useState(0);

  const stats = useMemo(() => StatsService.overview(), []);
  const articles = useMemo(() => ArticleService.list().slice(0, 3), []);

  const submitQuick = (e) => {
    e.preventDefault();
    const validation = FactCheckingService.validate(quickClaim);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }
    navigate('/cek-fakta', { state: { claim: quickClaim, autoRun: true } });
  };

  const toggleBookmark = (article) => {
    if (!user) {
      toast('Masuk terlebih dahulu untuk menyimpan artikel.', 'info');
      navigate('/login');
      return;
    }
    const saved = BookmarkService.toggle(user.id, 'article', article.id);
    setBookmarkTick((t) => t + 1);
    toast(saved ? 'Artikel disimpan ke bookmark.' : 'Bookmark artikel dihapus.', 'info');
  };

  const statCards = [
    { label: 'Total pemeriksaan', value: stats.totalChecks, icon: FileSearch, color: 'text-primary bg-blue-50 dark:bg-blue-500/10' },
    { label: 'Informasi terverifikasi', value: stats.verified, icon: BadgeCheck, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10' },
    { label: 'Informasi tidak akurat', value: stats.inaccurate, icon: XCircle, color: 'text-rose-600 bg-rose-50 dark:bg-rose-500/10' },
    { label: 'Artikel edukasi', value: stats.totalArticles, icon: BookOpen, color: 'text-violet-600 bg-violet-50 dark:bg-violet-500/10' },
  ];

  return (
    <>
      <Seo />
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-50 via-appbg to-appbg dark:from-blue-950/40 dark:via-slate-950 dark:to-slate-950" />
        <div className="hero-grid absolute inset-0" />
        <motion.div
          aria-hidden="true"
          className="absolute -left-24 top-16 h-72 w-72 rounded-full bg-secondary/20 blur-3xl"
          animate={{ y: [0, 24, 0] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          aria-hidden="true"
          className="absolute -right-20 top-40 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl"
          animate={{ y: [0, -20, 0] }} transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:pb-24 lg:pt-20">
          <motion.div variants={container} initial="hidden" animate="show">
            <motion.span variants={item} className="chip bg-white text-primary ring-blue-200 shadow-soft dark:bg-slate-900 dark:ring-blue-500/30">
              <Sparkles className="h-3.5 w-3.5" /> Platform Pemeriksaan Fakta & Literasi Digital
            </motion.span>
            <motion.h1 variants={item} className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.4rem]">
              Jangan Mudah Percaya, <span className="gradient-text">Pastikan Faktanya.</span>
            </motion.h1>
            <motion.p variants={item} className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              Tempel klaim dari WhatsApp, Instagram, TikTok, atau Facebook. CekFakta membantu
              menganalisis, mencocokkan referensi tepercaya, dan menjelaskan hasilnya —
              sebelum Anda meneruskannya.
            </motion.p>
            <motion.form variants={item} onSubmit={submitQuick} className="card mt-7 p-2.5">
              <label htmlFor="quick-claim" className="sr-only">Pemeriksaan cepat</label>
              <textarea
                id="quick-claim"
                rows={3}
                value={quickClaim}
                onChange={(e) => { setQuickClaim(e.target.value); setError(''); }}
                placeholder="Tempel klaim yang ingin diperiksa di sini…"
                className="w-full resize-none rounded-2xl bg-transparent px-3.5 py-2.5 text-sm outline-none placeholder:text-slate-400"
              />
              {error && <p className="px-3.5 pb-1 text-sm font-medium text-rose-600" role="alert">{error}</p>}
              <div className="flex flex-col gap-2 px-1 pb-1 sm:flex-row">
                <button type="submit" className="btn-primary flex-1">
                  <SearchCheck className="h-4 w-4" /> Periksa Sekarang
                </button>
                <Link to="/edukasi" className="btn-secondary flex-1">Pelajari Lebih Lanjut</Link>
              </div>
            </motion.form>
            <motion.p variants={item} className="mt-3 text-xs text-slate-400">
              Mode demonstrasi: analisis bersifat simulasi berbasis aturan transparan, bukan verifikasi faktual sungguhan.
            </motion.p>
          </motion.div>

          {/* Ilustrasi visual */}
          <motion.div
            initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.25 }}
            className="relative mx-auto w-full max-w-md"
            aria-hidden="true"
          >
            <div className="card relative overflow-hidden p-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">Hasil Pemeriksaan</span>
                <StatusBadge status="TIDAK_AKURAT" />
              </div>
              <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                “Minum air lemon setiap pagi dapat menyembuhkan kanker dalam 7 hari tanpa obat…”
              </p>
              <div className="mt-5 space-y-3">
                {[['Kecocokan referensi', 92], ['Kredibilitas sumber', 95], ['Konsistensi bukti', 88]].map(([label, value]) => (
                  <div key={label}>
                    <div className="mb-1 flex justify-between text-xs font-semibold text-slate-500">
                      <span>{label}</span><span>{value}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-primary to-emerald-500"
                        initial={{ width: 0 }} animate={{ width: `${value}%` }}
                        transition={{ duration: 1.1, delay: 0.6, ease: 'easeOut' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex items-center gap-2 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
                <XCircle className="h-4 w-4 shrink-0" />
                Tidak ada bukti ilmiah; rujuk WHO & Kemenkes.
              </div>
            </div>
            <motion.div
              className="card absolute -left-4 -top-5 flex items-center gap-2 px-4 py-3 sm:-left-10"
              animate={{ y: [0, -10, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ShieldCheck className="h-5 w-5 text-emerald-500" />
              <span className="text-sm font-bold">Sumber Tepercaya</span>
            </motion.div>
            <motion.div
              className="card absolute -bottom-5 -right-3 flex items-center gap-2 px-4 py-3 sm:-right-8"
              animate={{ y: [0, 10, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Radar className="h-5 w-5 text-primary" />
              <span className="text-sm font-bold">Analisis 6 Tahap</span>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* STATISTIK */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {statCards.map((stat, i) => (
            <Reveal key={stat.label} delay={i * 0.08}>
              <div className="card flex h-full items-center gap-4 p-5 transition hover:-translate-y-1 hover:shadow-lift">
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${stat.color}`}>
                  <stat.icon className="h-6 w-6" />
                </span>
                <span>
                  <span className="block text-2xl font-extrabold">{stat.value}</span>
                  <span className="block text-xs font-medium text-slate-500">{stat.label}</span>
                </span>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-slate-400">
          Statistik dihitung langsung dari data aplikasi pada perangkat ini (data demonstrasi lokal).
        </p>
      </section>

      {/* CARA KERJA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="chip bg-blue-50 text-primary ring-blue-200 dark:bg-blue-500/10 dark:ring-blue-500/30">Cara Kerja</span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Empat Langkah, Satu Kebiasaan Baik</h2>
          <p className="mt-3 text-slate-500 dark:text-slate-400">Periksa sebelum percaya — prosesnya kurang dari satu menit.</p>
        </Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS.map((step, i) => (
            <Reveal key={step.title} delay={i * 0.1}>
              <div className="card relative h-full p-6 transition hover:-translate-y-1.5 hover:shadow-lift">
                <span className="absolute right-5 top-4 text-4xl font-extrabold text-slate-100 dark:text-slate-800">{i + 1}</span>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-white shadow-soft">
                  <step.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-bold">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{step.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* MENGAPA + FITUR */}
      <section className="bg-white py-20 dark:bg-slate-900/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="chip bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:ring-emerald-500/30">Mengapa Harus CekFakta?</span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Hoaks Menyebar Cepat. Verifikasi Harus Lebih Cepat.</h2>
            <p className="mt-3 text-slate-500 dark:text-slate-400">
              CekFakta tidak memberi vonis dari kata tertentu saja. Bila bukti belum cukup,
              statusnya jujur: <strong>Belum Terverifikasi</strong> — lengkap dengan alasan dan
              langkah pemeriksaan lanjutan.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature, i) => (
              <Reveal key={feature.title} delay={(i % 3) * 0.1}>
                <div className="card h-full p-6 transition hover:-translate-y-1.5 hover:shadow-lift">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-primary dark:bg-blue-500/10">
                    <feature.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-bold">{feature.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{feature.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ARTIKEL TERBARU */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="chip bg-violet-50 text-violet-700 ring-violet-200 dark:bg-violet-500/10 dark:ring-violet-500/30">Edukasi</span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight">Artikel Edukasi Terbaru</h2>
            </div>
            <Link to="/edukasi" className="btn-secondary">
              Lihat Semua Artikel <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" key={bookmarkTick}>
          {articles.map((article, i) => (
            <Reveal key={article.id} delay={i * 0.1}>
              <ArticleCard
                article={article}
                bookmarked={user ? BookmarkService.isBookmarked(user.id, 'article', article.id) : false}
                onToggleBookmark={toggleBookmark}
              />
            </Reveal>
          ))}
        </div>
      </section>

      {/* TIPS */}
      <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="overflow-hidden rounded-[2rem] bg-navy text-white shadow-lift">
            <div className="grid lg:grid-cols-[1fr_1.4fr]">
              <div className="relative p-8 sm:p-10">
                <div className="hero-grid absolute inset-0 opacity-40" />
                <div className="relative">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
                    <Lightbulb className="h-6 w-6 text-amber-400" />
                  </span>
                  <h2 className="mt-5 text-3xl font-extrabold tracking-tight">Tips Mengenali Hoaks</h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    Enam kebiasaan sederhana yang melindungi Anda dan keluarga dari informasi palsu.
                    Uji pemahaman Anda lewat kuis literasi digital.
                  </p>
                  <Link to="/kuis" className="btn-primary mt-6 !bg-white !text-navy hover:!bg-blue-50">
                    <Trophy className="h-4 w-4" /> Ikuti Kuis Literasi
                  </Link>
                </div>
              </div>
              <ul className="grid gap-px bg-white/10 sm:grid-cols-2">
                {TIPS.map((tip, i) => (
                  <li key={tip} className="bg-navy p-6">
                    <span className="text-sm font-extrabold text-secondary">0{i + 1}</span>
                    <p className="mt-2 text-sm leading-relaxed text-slate-200">{tip}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary via-secondary to-emerald-600 px-6 py-14 text-center text-white shadow-lift sm:px-10">
            <div className="hero-grid absolute inset-0 opacity-50" />
            <div className="relative mx-auto max-w-2xl">
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Ada Informasi Mencurigakan Hari Ini?</h2>
              <p className="mt-3 text-blue-100">
                Periksa dulu sebelum meneruskannya ke grup keluarga. Satu pemeriksaan
                bisa memutus rantai hoaks untuk puluhan orang.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Link to="/cek-fakta" className="btn-primary !bg-white !text-primary hover:!bg-blue-50">
                  <SearchCheck className="h-4 w-4" /> Mulai Periksa Fakta
                </Link>
                {!user && (
                  <Link to="/register" className="btn-secondary !bg-white/10 !text-white ring-white/40 hover:!bg-white/20">
                    Buat Akun Gratis
                  </Link>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
