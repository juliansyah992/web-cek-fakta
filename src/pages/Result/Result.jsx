import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Bookmark, BookmarkCheck, CalendarDays, CheckCircle2, Copy,
  ExternalLink, FileDown, Link2, MessageCircle, RefreshCw, Send, ShieldAlert,
  Sparkles, Star, XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import {
  Breadcrumb, ConfidenceMeter, EmptyState, Seo, StatusBadge,
} from '../../components/common/ui.jsx';
import { STATUS } from '../../data/seed.js';
import { BookmarkService, CheckService, FeedbackService } from '../../services/domain.js';
import { SourceCredibilityService } from '../../services/sourceCredibility.js';
import { copyText, cx, formatDate } from '../../utils/helpers.js';
import { exportCheckToPdf } from '../../utils/exportPdf.js';

export default function Result() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, toast, refreshNotifications } = useApp();
  const check = useMemo(() => CheckService.get(id), [id]);
  const [bookmarked, setBookmarked] = useState(
    () => (user && check ? BookmarkService.isBookmarked(user.id, 'check', check.id) : false),
  );
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [recheckResult, setRecheckResult] = useState(null);

  if (!check) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Seo title="Hasil Tidak Ditemukan" />
        <EmptyState
          icon={ShieldAlert}
          title="Hasil pemeriksaan tidak ditemukan"
          description="Tautan mungkin sudah tidak berlaku, atau data tersimpan di perangkat/browser yang berbeda (mode demonstrasi memakai penyimpanan lokal)."
          action={<Link to="/cek-fakta" className="btn-primary">Periksa Klaim Baru</Link>}
        />
      </div>
    );
  }

  const meta = STATUS[check.status];
  const resultUrl = `${window.location.origin}/hasil/${check.id}`;
  const shareText = `Hasil pemeriksaan CekFakta: klaim “${check.claim}” berstatus ${meta.label} (keyakinan sistem ${check.confidence}%). Periksa sebelum percaya!`;

  const requireLogin = (action) => {
    if (user) return false;
    toast(`Masuk terlebih dahulu untuk ${action}.`, 'info');
    navigate('/login');
    return true;
  };

  const toggleBookmark = () => {
    if (requireLogin('menyimpan bookmark')) return;
    const saved = BookmarkService.toggle(user.id, 'check', check.id);
    setBookmarked(saved);
    toast(saved ? 'Hasil disimpan ke bookmark & riwayat Anda.' : 'Bookmark hasil dihapus.', 'info');
  };

  const copyResult = async () => {
    const text = `${shareText}\n\nRingkasan: ${check.summary}\n\n${check.disclaimer}`;
    toast(await copyText(text) ? 'Hasil pemeriksaan disalin.' : 'Gagal menyalin hasil.', 'info');
  };

  const copyLink = async () => {
    toast(await copyText(resultUrl) ? 'Tautan hasil disalin.' : 'Gagal menyalin tautan.', 'info');
  };

  const downloadPdf = async () => {
    try {
      await exportCheckToPdf(check);
      toast('Laporan PDF berhasil diunduh.');
    } catch {
      toast('Gagal membuat PDF. Coba lagi.', 'error');
    }
  };

  const sendFeedback = (e) => {
    e.preventDefault();
    if (feedback.trim().length < 5) {
      toast('Tulis feedback minimal 5 karakter.', 'error');
      return;
    }
    FeedbackService.create({ checkId: check.id, userId: user?.id, rating, message: feedback });
    refreshNotifications();
    setFeedbackSent(true);
    toast('Feedback berhasil dikirim. Terima kasih!');
  };

  const recheck = () => {
    const fresh = CheckService.create({ claim: check.claim, source: check.source, userId: user?.id });
    setRecheckResult(fresh);
    refreshNotifications();
    toast('Klaim diperiksa ulang. Bandingkan hasilnya di bawah.');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Seo title="Hasil Analisis" description={check.summary} />
      <Breadcrumb items={[
        { label: 'Beranda', to: '/' },
        { label: 'Cek Fakta', to: '/cek-fakta' },
        { label: 'Hasil Analisis' },
      ]} />

      <motion.section
        initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="card overflow-hidden"
      >
        <div className="h-2" style={{ background: `linear-gradient(90deg, ${meta.color}, #2563EB)` }} />
        <div className="p-6 sm:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center">
            <div className="flex-1">
              <StatusBadge status={check.status} size="lg" />
              <h1 className="mt-4 text-2xl font-extrabold leading-snug tracking-tight sm:text-3xl">
                “{check.claim}”
              </h1>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4" /> {formatDate(check.createdAt, true)}
                </span>
                <span>Sumber klaim: <strong className="text-slate-700 dark:text-slate-200">{check.source}</strong></span>
                <span>Jenis: <strong className="text-slate-700 dark:text-slate-200">{check.claimType}</strong></span>
                {check.matchedTopic && <span>Topik: <strong className="text-slate-700 dark:text-slate-200">{check.matchedTopic}</strong></span>}
              </div>
              <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">{check.summary}</p>
              <p className="mt-3 text-sm text-slate-500">{meta.description}</p>
            </div>
            <div className="flex flex-col items-center gap-2 self-center">
              <ConfidenceMeter value={check.confidence} status={check.status} />
              <span className="max-w-40 text-center text-xs text-slate-400">
                Keyakinan sistem berdasarkan bukti, bukan angka acak
              </span>
            </div>
          </div>

          <div className="mt-6 grid gap-3 rounded-3xl bg-slate-50 p-5 dark:bg-slate-800/60 sm:grid-cols-3">
            {check.confidenceFactors.map((factor) => (
              <p key={factor} className="flex gap-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" /> {factor}
              </p>
            ))}
          </div>

          <div className="no-print mt-6 flex flex-wrap gap-2">
            <button type="button" className="btn-secondary !px-4 !py-2.5" onClick={toggleBookmark}>
              {bookmarked ? <BookmarkCheck className="h-4 w-4 text-primary" /> : <Bookmark className="h-4 w-4" />}
              {bookmarked ? 'Tersimpan' : 'Bookmark Hasil'}
            </button>
            <button type="button" className="btn-secondary !px-4 !py-2.5" onClick={copyResult}>
              <Copy className="h-4 w-4" /> Salin Hasil
            </button>
            <a
              className="btn-secondary !px-4 !py-2.5"
              href={`https://wa.me/?text=${encodeURIComponent(`${shareText}\n${resultUrl}`)}`}
              target="_blank" rel="noreferrer"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600" /> Bagikan ke WhatsApp
            </a>
            <button type="button" className="btn-secondary !px-4 !py-2.5" onClick={copyLink}>
              <Link2 className="h-4 w-4" /> Salin Tautan
            </button>
            <button type="button" className="btn-secondary !px-4 !py-2.5" onClick={downloadPdf}>
              <FileDown className="h-4 w-4" /> Ekspor PDF
            </button>
            <button type="button" className="btn-secondary !px-4 !py-2.5" onClick={recheck}>
              <RefreshCw className="h-4 w-4" /> Periksa Ulang
            </button>
          </div>

          {recheckResult && (
            <div className="mt-5 rounded-3xl bg-blue-50 p-5 ring-1 ring-blue-200 dark:bg-blue-500/10 dark:ring-blue-500/30">
              <p className="font-bold">Perbandingan pemeriksaan ulang</p>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                <span>Hasil lama:</span> <StatusBadge status={check.status} />
                <span className="font-semibold">{check.confidence}%</span>
                <span aria-hidden="true">→</span>
                <span>Hasil baru:</span> <StatusBadge status={recheckResult.status} />
                <span className="font-semibold">{recheckResult.confidence}%</span>
              </div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {recheckResult.status === check.status
                  ? 'Status tidak berubah — hasil simulasi konsisten untuk klaim yang sama.'
                  : 'Status berubah karena basis pengetahuan/referensi telah diperbarui.'}
              </p>
              <Link to={`/hasil/${recheckResult.id}`} className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline">
                Buka hasil pemeriksaan terbaru <ArrowLeft className="h-4 w-4 rotate-180" />
              </Link>
            </div>
          )}
        </div>
      </motion.section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card p-6 sm:p-7">
          <h2 className="text-lg font-extrabold">Alasan Penentuan Status</h2>
          <ul className="mt-4 space-y-3">
            {check.reasoning.map((reason) => (
              <li key={reason} className="flex gap-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {reason}
              </li>
            ))}
          </ul>
          <h3 className="mt-6 font-bold">Kata Kunci</h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {check.keywords.length
              ? check.keywords.map((keyword) => (
                <span key={keyword} className="chip bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700">{keyword}</span>
              ))
              : <span className="text-sm text-slate-400">Tidak ada kata kunci dominan.</span>}
          </div>
          {(check.entities.length > 0 || check.locations.length > 0 || check.dates.length > 0) && (
            <dl className="mt-5 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
              {check.entities.length > 0 && <div><dt className="inline font-bold">Tokoh/organisasi terdeteksi: </dt><dd className="inline">{check.entities.join(', ')}</dd></div>}
              {check.locations.length > 0 && <div><dt className="inline font-bold">Lokasi terdeteksi: </dt><dd className="inline">{check.locations.join(', ')}</dd></div>}
              {check.dates.length > 0 && <div><dt className="inline font-bold">Tanggal/waktu terdeteksi: </dt><dd className="inline">{check.dates.join(', ')}</dd></div>}
            </dl>
          )}
        </section>

        <section className="card p-6 sm:p-7">
          <h2 className="text-lg font-extrabold">Bukti Pendukung & Pembantah</h2>
          <div className="mt-4 space-y-4">
            <div>
              <p className="flex items-center gap-2 text-sm font-bold text-emerald-600">
                <CheckCircle2 className="h-4 w-4" /> Bukti pendukung ({check.supporting.length})
              </p>
              {check.supporting.length
                ? <ul className="mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">{check.supporting.map((r) => <li key={r.id}>• {r.name} — {r.summary}</li>)}</ul>
                : <p className="mt-1.5 text-sm text-slate-400">Tidak ada referensi tepercaya yang mendukung klaim ini dalam basis data demonstrasi.</p>}
            </div>
            <div>
              <p className="flex items-center gap-2 text-sm font-bold text-rose-600">
                <XCircle className="h-4 w-4" /> Bukti pembantah ({check.refuting.length})
              </p>
              {check.refuting.length
                ? <ul className="mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">{check.refuting.map((r) => <li key={r.id}>• {r.name} — {r.summary}</li>)}</ul>
                : <p className="mt-1.5 text-sm text-slate-400">Tidak ada referensi tepercaya yang membantah klaim ini dalam basis data demonstrasi.</p>}
            </div>
          </div>
          <h3 className="mt-6 font-bold">Saran Verifikasi Lanjutan</h3>
          <ol className="mt-2.5 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {check.advice.map((advice) => <li key={advice}>{advice}</li>)}
          </ol>
        </section>
      </div>

      <section className="card mt-6 p-6 sm:p-7">
        <h2 className="text-lg font-extrabold">Referensi Sumber</h2>
        <p className="mt-1 text-sm text-slate-500">
          Referensi menunjuk ke halaman resmi lembaga tepercaya. Hubungan setiap sumber dengan klaim dinyatakan secara eksplisit.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {check.references.map((ref) => (
            <article key={`${ref.id}-${ref.relation}`} className="rounded-3xl bg-slate-50 p-5 ring-1 ring-appborder transition hover:ring-primary/40 dark:bg-slate-800/60 dark:ring-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                <span className={cx(
                  'chip',
                  ref.relation === 'Mendukung klaim' && 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:ring-emerald-500/30',
                  ref.relation === 'Membantah klaim' && 'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/10 dark:ring-rose-500/30',
                  ref.relation !== 'Mendukung klaim' && ref.relation !== 'Membantah klaim' && 'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:ring-amber-500/30',
                )}>
                  {ref.relation}
                </span>
                <span className="chip bg-white text-slate-600 ring-appborder dark:bg-slate-900 dark:ring-slate-700">
                  Kredibilitas {ref.credibility}/100 · {SourceCredibilityService.label(ref.credibility)}
                </span>
              </div>
              <h3 className="mt-3 font-bold">{ref.name}</h3>
              <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-300">{ref.title}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{ref.summary}</p>
              <p className="mt-2 text-xs text-slate-400">
                {ref.publishedAt ? `Tanggal publikasi: ${formatDate(ref.publishedAt)}` : 'Halaman resmi lembaga (diperbarui berkala oleh pemilik situs)'}
              </p>
              <a href={ref.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 break-all text-sm font-bold text-primary hover:underline">
                {ref.url} <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="card no-print mt-6 p-6 sm:p-7">
        <h2 className="text-lg font-extrabold">Apakah hasil ini membantu?</h2>
        {feedbackSent ? (
          <p className="mt-3 flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" /> Feedback Anda sudah terkirim dan tercatat untuk ditinjau admin.
          </p>
        ) : (
          <form onSubmit={sendFeedback} className="mt-4">
            <div className="flex items-center gap-1" role="radiogroup" aria-label="Penilaian hasil">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value} type="button" role="radio" aria-checked={rating === value}
                  aria-label={`${value} bintang`} onClick={() => setRating(value)}
                  className="rounded-lg p-1 transition hover:scale-110"
                >
                  <Star className={cx('h-7 w-7', value <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300')} />
                </button>
              ))}
              <span className="ml-2 text-sm font-semibold text-slate-500">{rating}/5</span>
            </div>
            <label htmlFor="feedback" className="label mt-4">Masukan Anda</label>
            <textarea
              id="feedback" rows={3} value={feedback} onChange={(e) => setFeedback(e.target.value)}
              placeholder="Mis. penjelasan sudah jelas, tetapi saya ingin referensi tambahan…"
              className="input resize-y"
            />
            <button type="submit" className="btn-primary mt-4">
              <Send className="h-4 w-4" /> Kirim Feedback
            </button>
          </form>
        )}
      </section>

      <div className="mt-6 flex gap-3 rounded-3xl bg-amber-50 p-5 text-sm leading-relaxed text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-200 dark:ring-amber-500/30">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
        <p><strong>Disclaimer:</strong> {check.disclaimer} Hasil ini dihasilkan oleh simulasi demonstrasi CekFakta, bukan verifikasi oleh jurnalis pemeriksa fakta.</p>
      </div>

      <div className="no-print mt-8 flex flex-wrap gap-3">
        <Link to="/cek-fakta" className="btn-primary"><ArrowLeft className="h-4 w-4" /> Periksa Klaim Lain</Link>
        <Link to="/riwayat" className="btn-secondary">Lihat Riwayat Saya</Link>
        <Link to="/edukasi" className="btn-secondary">Baca Edukasi Literasi</Link>
      </div>
    </div>
  );
}
