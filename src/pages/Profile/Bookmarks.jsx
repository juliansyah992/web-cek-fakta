import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import {
  ArticleCard, Breadcrumb, ConfirmModal, EmptyState, Seo, StatusBadge,
} from '../../components/common/ui.jsx';
import { ArticleService, BookmarkService, CheckService } from '../../services/domain.js';
import { formatDate, truncate } from '../../utils/helpers.js';

export default function Bookmarks() {
  const { user, toast } = useApp();
  const [tick, setTick] = useState(0);
  const [pendingRemove, setPendingRemove] = useState(null);

  const { savedArticles, savedChecks } = useMemo(() => {
    const bookmarks = BookmarkService.listForUser(user.id);
    return {
      savedArticles: bookmarks
        .filter((b) => b.type === 'article')
        .map((b) => ArticleService.get(b.refId))
        .filter(Boolean),
      savedChecks: bookmarks
        .filter((b) => b.type === 'check')
        .map((b) => CheckService.get(b.refId))
        .filter(Boolean),
    };
  }, [user.id, tick]);

  const removeBookmark = (type, refId) => {
    BookmarkService.toggle(user.id, type, refId);
    setTick((t) => t + 1);
    toast('Bookmark dihapus.', 'info');
  };

  const empty = savedArticles.length === 0 && savedChecks.length === 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Seo title="Bookmark Saya" description="Hasil pemeriksaan dan artikel edukasi yang Anda simpan." />
      <Breadcrumb items={[{ label: 'Beranda', to: '/' }, { label: 'Bookmark' }]} />
      <span className="chip bg-blue-50 text-primary ring-blue-200 dark:bg-blue-500/10 dark:ring-blue-500/30">
        <Bookmark className="h-3.5 w-3.5" /> Koleksi Pribadi
      </span>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight">Bookmark Saya</h1>
      <p className="mt-1.5 text-slate-500 dark:text-slate-400">
        {savedChecks.length} hasil pemeriksaan dan {savedArticles.length} artikel tersimpan.
      </p>

      {empty ? (
        <div className="mt-8">
          <EmptyState
            icon={Bookmark}
            title="Belum ada bookmark"
            description="Simpan hasil pemeriksaan atau artikel edukasi agar mudah ditemukan kembali di sini."
            action={(
              <div className="flex flex-wrap justify-center gap-2">
                <Link to="/cek-fakta" className="btn-primary">Periksa Klaim</Link>
                <Link to="/edukasi" className="btn-secondary">Jelajahi Edukasi</Link>
              </div>
            )}
          />
        </div>
      ) : (
        <>
          {savedChecks.length > 0 && (
            <section className="mt-9">
              <h2 className="text-xl font-extrabold">Hasil Pemeriksaan Tersimpan</h2>
              <ul className="mt-4 space-y-3.5">
                {savedChecks.map((check) => (
                  <li key={check.id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={check.status} />
                        <span className="text-xs font-semibold text-slate-400">Keyakinan {check.confidence}% · {formatDate(check.createdAt)}</span>
                      </div>
                      <p className="mt-2 font-semibold leading-snug">“{truncate(check.claim, 150)}”</p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <Link to={`/hasil/${check.id}`} className="btn-secondary !px-4 !py-2.5">
                        Detail <ArrowRight className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setPendingRemove({ type: 'check', refId: check.id, label: 'hasil pemeriksaan ini' })}
                        aria-label="Hapus bookmark hasil ini"
                        className="inline-flex items-center justify-center rounded-xl bg-rose-50 px-3.5 py-2.5 text-rose-600 ring-1 ring-rose-200 transition hover:bg-rose-100 active:scale-95 dark:bg-rose-500/10 dark:ring-rose-500/30"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {savedArticles.length > 0 && (
            <section className="mt-10">
              <h2 className="text-xl font-extrabold">Artikel Tersimpan</h2>
              <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {savedArticles.map((article) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    bookmarked
                    onToggleBookmark={() => setPendingRemove({ type: 'article', refId: article.id, label: 'artikel ini' })}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <ConfirmModal
        open={Boolean(pendingRemove)}
        onClose={() => setPendingRemove(null)}
        onConfirm={() => {
          if (pendingRemove) removeBookmark(pendingRemove.type, pendingRemove.refId);
          setPendingRemove(null);
        }}
        title="Hapus bookmark?"
        message={pendingRemove ? `Bookmark ${pendingRemove.label} akan dihapus dari koleksi Anda.` : ''}
        confirmLabel="Ya, hapus bookmark"
      />
    </div>
  );
}
