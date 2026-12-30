import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, History as HistoryIcon, Search, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import {
  Breadcrumb, ConfirmModal, EmptyState, Pagination, Seo, StatusBadge,
} from '../../components/common/ui.jsx';
import { STATUS } from '../../data/seed.js';
import { CheckService } from '../../services/domain.js';
import { cx, formatDate, paginate, truncate } from '../../utils/helpers.js';

const PER_PAGE = 6;

export default function History() {
  const { user, toast } = useApp();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('SEMUA');
  const [page, setPage] = useState(1);
  const [tick, setTick] = useState(0);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const checks = useMemo(
    () => (user ? CheckService.listForUser(user.id) : []),
    [user, tick],
  );
  const filtered = checks.filter((check) => {
    const matchesStatus = status === 'SEMUA' || check.status === status;
    return matchesStatus && check.claim.toLowerCase().includes(query.trim().toLowerCase());
  });
  const { slice, totalPages, page: safePage } = paginate(filtered, page, PER_PAGE);

  const deleteOne = () => {
    if (pendingDelete && CheckService.remove(pendingDelete.id, user.id)) {
      toast('Riwayat pemeriksaan dihapus.', 'info');
      setTick((t) => t + 1);
    }
    setPendingDelete(null);
  };

  const deleteAll = () => {
    const count = CheckService.removeAllForUser(user.id);
    toast(`${count} riwayat pemeriksaan dihapus.`, 'info');
    setConfirmClear(false);
    setPage(1);
    setTick((t) => t + 1);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Seo title="Riwayat Pemeriksaan" description="Riwayat pemeriksaan fakta yang hanya dapat dilihat oleh pemilik akun." />
      <Breadcrumb items={[{ label: 'Beranda', to: '/' }, { label: 'Riwayat' }]} />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="chip bg-blue-50 text-primary ring-blue-200 dark:bg-blue-500/10 dark:ring-blue-500/30">
            <HistoryIcon className="h-3.5 w-3.5" /> Riwayat Pribadi
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight">Riwayat Pemeriksaan</h1>
          <p className="mt-1.5 text-slate-500 dark:text-slate-400">
            Hanya Anda yang dapat melihat riwayat ini ({checks.length} pemeriksaan tersimpan).
          </p>
        </div>
        {checks.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-600 ring-1 ring-rose-200 transition hover:bg-rose-100 active:scale-[0.98] dark:bg-rose-500/10 dark:ring-rose-500/30"
          >
            <Trash2 className="h-4 w-4" /> Hapus Semua
          </button>
        )}
      </div>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <label htmlFor="search-history" className="sr-only">Cari riwayat</label>
          <input
            id="search-history" type="search" value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            placeholder="Cari klaim dalam riwayat…"
            className="input !pl-12"
          />
        </div>
        <label className="sr-only" htmlFor="filter-status">Filter status</label>
        <select
          id="filter-status" value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="input sm:w-56"
        >
          <option value="SEMUA">Semua Status</option>
          {Object.values(STATUS).map((meta) => (
            <option key={meta.key} value={meta.key}>{meta.label}</option>
          ))}
        </select>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {['SEMUA', ...Object.keys(STATUS)].map((option) => (
          <button
            key={option} type="button"
            onClick={() => { setStatus(option); setPage(1); }}
            aria-pressed={status === option}
            className={cx(
              'rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wide ring-1 transition active:scale-95',
              status === option
                ? 'bg-primary text-white ring-primary'
                : 'bg-white text-slate-600 ring-appborder hover:ring-primary/50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700',
            )}
          >
            {option === 'SEMUA' ? 'Semua' : STATUS[option].label}
            {' '}({option === 'SEMUA' ? checks.length : checks.filter((c) => c.status === option).length})
          </button>
        ))}
      </div>

      {checks.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={HistoryIcon}
            title="Belum ada riwayat pemeriksaan"
            description="Klaim yang Anda periksa saat masuk akan tersimpan di sini agar mudah dibuka kembali."
            action={<Link to="/cek-fakta" className="btn-primary">Periksa Klaim Pertama</Link>}
          />
        </div>
      ) : slice.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={Search}
            title="Tidak ada hasil yang cocok"
            description="Coba ubah kata pencarian atau filter status."
            action={(
              <button type="button" className="btn-primary" onClick={() => { setQuery(''); setStatus('SEMUA'); setPage(1); }}>
                Reset Filter
              </button>
            )}
          />
        </div>
      ) : (
        <ul className="mt-6 space-y-3.5">
          {slice.map((check) => (
            <li key={check.id} className="card flex flex-col gap-4 p-5 transition hover:shadow-lift sm:flex-row sm:items-center">
              <span
                className="hidden h-12 w-1.5 shrink-0 rounded-full sm:block"
                style={{ backgroundColor: STATUS[check.status].color }}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={check.status} />
                  <span className="text-xs font-semibold text-slate-400">Keyakinan {check.confidence}%</span>
                  <span className="chip bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">{check.source}</span>
                </div>
                <p className="mt-2 font-semibold leading-snug">“{truncate(check.claim, 150)}”</p>
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400">
                  <CalendarDays className="h-3.5 w-3.5" /> {formatDate(check.createdAt, true)}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Link to={`/hasil/${check.id}`} className="btn-secondary !px-4 !py-2.5">
                  Detail <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setPendingDelete(check)}
                  aria-label="Hapus riwayat ini"
                  className="inline-flex items-center justify-center rounded-xl bg-rose-50 px-3.5 py-2.5 text-rose-600 ring-1 ring-rose-200 transition hover:bg-rose-100 active:scale-95 dark:bg-rose-500/10 dark:ring-rose-500/30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Pagination page={safePage} totalPages={totalPages} onChange={setPage} />

      <ConfirmModal
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={deleteOne}
        title="Hapus riwayat ini?"
        message={pendingDelete ? `Klaim “${truncate(pendingDelete.claim, 90)}” akan dihapus permanen dari riwayat Anda.` : ''}
      />
      <ConfirmModal
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={deleteAll}
        title="Hapus semua riwayat?"
        message={`Seluruh ${checks.length} riwayat pemeriksaan Anda akan dihapus permanen dan tidak dapat dikembalikan.`}
        confirmLabel="Ya, hapus semua"
      />
    </div>
  );
}
