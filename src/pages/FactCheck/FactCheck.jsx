import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2, ClipboardPaste, Eraser, Info, Loader2, Radar, SearchCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { Breadcrumb, Seo } from '../../components/common/ui.jsx';
import { CLAIM_SOURCES, EXAMPLE_CLAIMS } from '../../data/seed.js';
import { CheckService } from '../../services/domain.js';
import { FactCheckingService, SCAN_STAGES } from '../../services/factChecking.js';
import { cx } from '../../utils/helpers.js';

const TONE_CLASSES = {
  rose: 'bg-rose-50 text-rose-700 ring-rose-200 hover:ring-rose-400 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/30',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200 hover:ring-emerald-400 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200 hover:ring-amber-400 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30',
};

export default function FactCheck() {
  const { user, toast, refreshNotifications } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [claim, setClaim] = useState(location.state?.claim || '');
  const [source, setSource] = useState(location.state?.source || 'WhatsApp');
  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(false);
  const [stage, setStage] = useState(0);
  const autoRan = useRef(false);

  const runCheck = (text = claim, src = source) => {
    const validation = FactCheckingService.validate(text);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }
    setError('');
    setScanning(true);
    setStage(0);
  };

  // Alur pemindaian enam tahap (simulasi proses analisis).
  useEffect(() => {
    if (!scanning) return undefined;
    if (stage >= SCAN_STAGES.length) {
      const record = CheckService.create({ claim, source, userId: user?.id });
      refreshNotifications();
      toast('Pemeriksaan selesai. Berikut hasil analisisnya.');
      navigate(`/hasil/${record.id}`);
      return undefined;
    }
    const timer = setTimeout(() => setStage((s) => s + 1), 620);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scanning, stage]);

  useEffect(() => {
    if (location.state?.autoRun && !autoRan.current) {
      autoRan.current = true;
      runCheck(location.state.claim, location.state.source || 'WhatsApp');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text) {
        toast('Clipboard kosong. Salin teks klaim terlebih dahulu.', 'info');
        return;
      }
      setClaim(text.slice(0, 2000));
      setError('');
      toast('Teks berhasil ditempel dari clipboard.');
    } catch {
      toast('Browser tidak mengizinkan akses clipboard. Tempel manual dengan Ctrl+V.', 'error');
    }
  };

  const progress = Math.round((stage / SCAN_STAGES.length) * 100);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Seo title="Cek Fakta" description="Periksa klaim dari WhatsApp, Instagram, TikTok, Facebook, dan media lainnya." />
      <Breadcrumb items={[{ label: 'Beranda', to: '/' }, { label: 'Cek Fakta' }]} />

      <div className="text-center">
        <span className="chip bg-blue-50 text-primary ring-blue-200 dark:bg-blue-500/10 dark:ring-blue-500/30">
          <Radar className="h-3.5 w-3.5" /> Pemeriksaan Fakta
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Periksa Klaim, <span className="gradient-text">Bukan Sekadar Percaya</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-slate-500 dark:text-slate-400">
          Tempel informasi yang Anda terima. Sistem simulasi akan menganalisis struktur klaim,
          mencocokkannya dengan basis pengetahuan demonstrasi dan referensi tepercaya,
          lalu menjelaskan alasannya secara transparan.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {scanning ? (
          <motion.section
            key="scanning"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
            className="card mt-10 p-6 sm:p-10"
            aria-live="polite"
          >
            <div className="flex flex-col items-center">
              <div className="relative flex h-36 w-36 items-center justify-center">
                <span className="absolute inset-0 rounded-full bg-primary/10 animate-pulse-ring" />
                <span className="absolute inset-4 rounded-full bg-primary/10 animate-pulse-ring [animation-delay:0.5s]" />
                <motion.span
                  className="absolute inset-0 rounded-full border-2 border-dashed border-primary/40"
                  animate={{ rotate: 360 }} transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
                />
                <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary to-emerald-500 text-white shadow-lift">
                  <Radar className="h-9 w-9" />
                </span>
              </div>
              <h2 className="mt-6 text-xl font-extrabold">Memindai Klaim… {progress}%</h2>
              <p className="mt-1 max-w-lg truncate text-sm text-slate-500">“{claim}”</p>
              <div className="mt-6 h-3 w-full max-w-lg overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-primary via-secondary to-emerald-500"
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                />
              </div>
              <ol className="mt-8 grid w-full max-w-lg gap-2.5 text-left sm:grid-cols-2">
                {SCAN_STAGES.map((label, i) => {
                  const done = i < stage;
                  const active = i === stage;
                  return (
                    <li
                      key={label}
                      className={cx(
                        'flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold ring-1 transition',
                        done && 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30',
                        active && 'bg-blue-50 text-primary ring-blue-300 dark:bg-blue-500/10 dark:ring-blue-500/40',
                        !done && !active && 'text-slate-400 ring-appborder dark:ring-slate-800',
                      )}
                    >
                      {done
                        ? <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
                        : active
                          ? <Loader2 className="h-4.5 w-4.5 shrink-0 animate-spin" />
                          : <span className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10px] dark:bg-slate-800">{i + 1}</span>}
                      {label}
                    </li>
                  );
                })}
              </ol>
            </div>
          </motion.section>
        ) : (
          <motion.section
            key="form"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
            className="card mt-10 p-6 sm:p-8"
          >
            <label htmlFor="claim" className="label">Klaim yang ingin diperiksa</label>
            <textarea
              id="claim"
              rows={6}
              maxLength={2000}
              value={claim}
              onChange={(e) => { setClaim(e.target.value); setError(''); }}
              placeholder="Contoh: “Minum air lemon setiap pagi dapat menyembuhkan kanker dalam 7 hari…”"
              className={cx('input resize-y text-base leading-relaxed', error && 'ring-2 ring-rose-400')}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'claim-error' : 'claim-hint'}
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              {error
                ? <p id="claim-error" className="text-sm font-medium text-rose-600" role="alert">{error}</p>
                : <p id="claim-hint" className="text-xs text-slate-400">Minimal 15 karakter. Sertakan isi klaim selengkap mungkin.</p>}
              <span className={cx('text-xs font-semibold', claim.length > 1900 ? 'text-rose-500' : 'text-slate-400')}>
                {claim.length}/2.000 karakter
              </span>
            </div>

            <div className="mt-5">
              <span className="label">Dari mana informasi ini Anda dapatkan?</span>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Sumber informasi">
                {CLAIM_SOURCES.map((option) => (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={source === option}
                    onClick={() => setSource(option)}
                    className={cx(
                      'rounded-full px-4 py-2 text-sm font-semibold ring-1 transition active:scale-95',
                      source === option
                        ? 'bg-primary text-white ring-primary shadow-soft'
                        : 'bg-white text-slate-600 ring-appborder hover:ring-primary/50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700',
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <button type="button" className="btn-primary flex-1 !py-3.5 text-base" onClick={() => runCheck()}>
                <SearchCheck className="h-5 w-5" /> Periksa Sekarang
              </button>
              <button type="button" className="btn-secondary" onClick={pasteFromClipboard}>
                <ClipboardPaste className="h-4 w-4" /> Tempel
              </button>
              <button
                type="button" className="btn-secondary"
                onClick={() => { setClaim(''); setError(''); }}
                disabled={!claim}
              >
                <Eraser className="h-4 w-4" /> Hapus
              </button>
            </div>

            <div className="mt-8 border-t border-appborder pt-6 dark:border-slate-800">
              <p className="text-sm font-bold">Coba contoh klaim:</p>
              <div className="mt-3 flex flex-col gap-2">
                {EXAMPLE_CLAIMS.map((example) => (
                  <button
                    key={example.label}
                    type="button"
                    onClick={() => { setClaim(example.text); setSource(example.source); setError(''); }}
                    className={cx('rounded-2xl px-4 py-3 text-left ring-1 transition active:scale-[0.99]', TONE_CLASSES[example.tone])}
                  >
                    <span className="block text-xs font-bold uppercase tracking-wide">{example.label}</span>
                    <span className="mt-0.5 block text-sm">“{example.text}”</span>
                  </button>
                ))}
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <div className="mt-6 flex gap-3 rounded-3xl bg-amber-50 p-5 text-sm leading-relaxed text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-200 dark:ring-amber-500/30">
        <Info className="mt-0.5 h-5 w-5 shrink-0" />
        <p>
          <strong>Transparansi simulasi:</strong> hasil pemeriksaan dihasilkan oleh aturan
          demonstrasi yang dapat diuji, bukan AI atau verifikasi faktual sungguhan.
          Status benar/salah hanya diberikan bila klaim cocok kuat dengan basis pengetahuan
          berreferensi tepercaya; selebihnya berstatus Belum Terverifikasi.
          {!user && (
            <> Anda memeriksa sebagai tamu — <Link to="/login" className="font-bold underline">masuk</Link> agar riwayat tersimpan di akun Anda.</>
          )}
        </p>
      </div>
    </div>
  );
}
