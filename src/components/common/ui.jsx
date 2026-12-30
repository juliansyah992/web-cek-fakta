import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle, BookOpen, Brain, CheckCircle2, ChevronLeft, ChevronRight,
  Clock, Fish, Footprints, GraduationCap, HeartPulse, HelpCircle, ScanSearch,
  KeyRound, MessageSquareWarning, Scale, SearchCheck, ShieldCheck, Users, X, XCircle,
} from 'lucide-react';
import { STATUS } from '../../data/seed.js';
import { cx, formatDate, truncate } from '../../utils/helpers.js';

export function Seo({ title, description }) {
  const fullTitle = title ? `${title} — CekFakta` : 'CekFakta — Periksa Sebelum Percaya';
  const desc = description
    || 'Platform pemeriksaan fakta, identifikasi hoaks, dan edukasi literasi digital. Periksa Sebelum Percaya.';
  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:type" content="website" />
    </Helmet>
  );
}

const STATUS_ICONS = {
  TERVERIFIKASI: CheckCircle2,
  TIDAK_AKURAT: XCircle,
  BELUM_TERVERIFIKASI: HelpCircle,
};

export function StatusBadge({ status, size = 'md' }) {
  const meta = STATUS[status] || STATUS.BELUM_TERVERIFIKASI;
  const Icon = STATUS_ICONS[status] || HelpCircle;
  return (
    <span className={cx('chip uppercase tracking-wide', meta.classes, size === 'lg' && 'px-4 py-1.5 text-sm')}>
      <Icon className={size === 'lg' ? 'h-4 w-4' : 'h-3.5 w-3.5'} />
      {meta.label}
    </span>
  );
}

export function ConfidenceMeter({ value = 0, status }) {
  const [display, setDisplay] = useState(0);
  const color = STATUS[status]?.color || '#2563EB';
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / 1100);
      setDisplay(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <div className="relative h-36 w-36 shrink-0" role="img" aria-label={`Tingkat keyakinan ${value} persen`}>
      <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
        <circle cx="64" cy="64" r={radius} fill="none" strokeWidth="11" className="stroke-slate-200 dark:stroke-slate-800" />
        <motion.circle
          cx="64" cy="64" r={radius} fill="none" stroke={color} strokeWidth="11" strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - value / 100) }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-extrabold text-navy dark:text-white">{display}%</span>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Keyakinan</span>
      </div>
    </div>
  );
}

export function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1);
  return (
    <nav className="mt-8 flex items-center justify-center gap-2" aria-label="Pagination">
      <button type="button" className="btn-ghost !px-3" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Halaman sebelumnya">
        <ChevronLeft className="h-4 w-4" />
      </button>
      {pages.map((p, i) => (
        <span key={p} className="flex items-center gap-2">
          {i > 0 && pages[i - 1] !== p - 1 && <span className="text-slate-400">…</span>}
          <button
            type="button"
            onClick={() => onChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={cx(
              'h-10 w-10 rounded-xl text-sm font-semibold transition',
              p === page
                ? 'bg-primary text-white shadow-soft'
                : 'bg-white text-slate-600 ring-1 ring-appborder hover:ring-primary/40 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700',
            )}
          >
            {p}
          </button>
        </span>
      ))}
      <button type="button" className="btn-ghost !px-3" disabled={page >= totalPages} onClick={() => onChange(page + 1)} aria-label="Halaman berikutnya">
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}

export function EmptyState({ icon: Icon = HelpCircle, title, description, action }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-blue-50 text-primary dark:bg-blue-500/10">
        <Icon className="h-8 w-8" />
      </span>
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <EmptyState
      icon={AlertTriangle}
      title="Terjadi kesalahan"
      description={message || 'Data tidak dapat dimuat. Coba lagi beberapa saat.'}
      action={onRetry && <button type="button" className="btn-primary" onClick={onRetry}>Coba Lagi</button>}
    />
  );
}

export function SkeletonCards({ count = 3 }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card space-y-3 p-5">
          <div className="skeleton h-36 w-full" />
          <div className="skeleton h-4 w-3/4" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-1/2" />
        </div>
      ))}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide = false }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] flex items-end justify-center bg-navy/60 p-4 backdrop-blur-sm sm:items-center"
          onClick={onClose}
          role="dialog" aria-modal="true" aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            className={cx('card max-h-[88vh] w-full overflow-y-auto p-6', wide ? 'max-w-2xl' : 'max-w-md')}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <h3 className="text-lg font-bold">{title}</h3>
              <button type="button" onClick={onClose} aria-label="Tutup" className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-navy dark:hover:bg-slate-800">
                <X className="h-5 w-5" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmModal({ open, onClose, onConfirm, title, message, confirmLabel = 'Ya, hapus' }) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-sm text-slate-600 dark:text-slate-300">{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" className="btn-secondary" onClick={onClose}>Batal</button>
        <button
          type="button"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-rose-600 active:scale-[0.98]"
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function Breadcrumb({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
      {items.map((item, i) => (
        <span key={item.label} className="flex items-center gap-1.5">
          {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-300" />}
          {item.to
            ? <Link to={item.to} className="font-medium transition hover:text-primary">{item.label}</Link>
            : <span className="font-semibold text-navy dark:text-slate-100">{item.label}</span>}
        </span>
      ))}
    </nav>
  );
}

export function Reveal({ children, delay = 0, className }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

const ARTICLE_ICONS = {
  MessageSquareWarning, SearchCheck, ScanSearch, Brain, KeyRound, Fish,
  Footprints, ShieldCheck, Scale, HeartPulse, GraduationCap, Users, BookOpen,
};

export function ArticleVisual({ article, className = 'h-44' }) {
  const Icon = ARTICLE_ICONS[article.icon] || BookOpen;
  return (
    <div className={cx('relative overflow-hidden bg-gradient-to-br', article.gradient || 'from-blue-600 to-cyan-500', className)}>
      <div className="hero-grid absolute inset-0 opacity-60" />
      <Icon className="absolute -bottom-4 -right-3 h-32 w-32 text-white/20" strokeWidth={1.2} />
      <span className="absolute left-4 top-4 chip bg-white/20 text-white ring-white/30 backdrop-blur">
        {article.category}
      </span>
      <Icon className="absolute bottom-4 left-4 h-10 w-10 text-white" strokeWidth={1.6} />
    </div>
  );
}

export function ArticleCard({ article, bookmarked, onToggleBookmark }) {
  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', damping: 22, stiffness: 300 }}
      className="card group flex h-full flex-col overflow-hidden"
    >
      <Link to={`/edukasi/${article.id}`} aria-label={article.title}>
        <ArticleVisual article={article} />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <Link to={`/edukasi/${article.id}`} className="text-base font-bold leading-snug transition group-hover:text-primary">
          {article.title}
        </Link>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          {truncate(article.description, 120)}
        </p>
        <div className="mt-4 flex items-center justify-between gap-2 text-xs text-slate-400">
          <span>{article.author} · {formatDate(article.publishedAt)}</span>
          <span className="inline-flex shrink-0 items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {article.readingMinutes} mnt
          </span>
        </div>
        {onToggleBookmark && (
          <button
            type="button"
            onClick={() => onToggleBookmark(article)}
            className={cx(
              'mt-4 rounded-xl px-4 py-2.5 text-sm font-semibold ring-1 transition active:scale-[0.98]',
              bookmarked
                ? 'bg-blue-50 text-primary ring-blue-200 dark:bg-blue-500/10 dark:ring-blue-500/30'
                : 'text-slate-600 ring-appborder hover:ring-primary/40 dark:text-slate-300 dark:ring-slate-700',
            )}
          >
            {bookmarked ? 'Tersimpan di Bookmark' : 'Simpan Artikel'}
          </button>
        )}
      </div>
    </motion.article>
  );
}
