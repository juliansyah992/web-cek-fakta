import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Clock, Search, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import {
  ArticleCard, ArticleVisual, Breadcrumb, EmptyState, Pagination, Reveal, Seo,
} from '../../components/common/ui.jsx';
import { ARTICLE_CATEGORIES } from '../../data/seed.js';
import { ArticleService, BookmarkService } from '../../services/domain.js';
import { cx, formatDate, paginate } from '../../utils/helpers.js';

const PER_PAGE = 6;

export default function Education() {
  const { user, toast } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Semua');
  const [page, setPage] = useState(1);
  const [tick, setTick] = useState(0);

  const articles = useMemo(() => ArticleService.list(), [tick]);
  const featured = articles.find((a) => a.featured) || articles[0];

  const filtered = articles.filter((article) => {
    const matchesCategory = category === 'Semua' || article.category === category;
    const haystack = `${article.title} ${article.description} ${article.category} ${article.author}`.toLowerCase();
    return matchesCategory && haystack.includes(query.trim().toLowerCase());
  });
  const { slice, totalPages, page: safePage } = paginate(filtered, page, PER_PAGE);

  const toggleBookmark = (article) => {
    if (!user) {
      toast('Masuk terlebih dahulu untuk menyimpan artikel.', 'info');
      navigate('/login');
      return;
    }
    const saved = BookmarkService.toggle(user.id, 'article', article.id);
    setTick((t) => t + 1);
    toast(saved ? 'Artikel disimpan ke bookmark.' : 'Bookmark artikel dihapus.', 'info');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Seo title="Edukasi Literasi Digital" description="Artikel tips mengenali hoaks, memeriksa sumber, keamanan digital, literasi media, dan privasi internet." />
      <Breadcrumb items={[{ label: 'Beranda', to: '/' }, { label: 'Edukasi' }]} />

      <div className="max-w-3xl">
        <span className="chip bg-violet-50 text-violet-700 ring-violet-200 dark:bg-violet-500/10 dark:ring-violet-500/30">
          <BookOpen className="h-3.5 w-3.5" /> Edukasi Literasi Digital
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Belajar Mengenali Hoaks, <span className="gradient-text">Selangkah Lebih Cerdas</span>
        </h1>
        <p className="mt-3 text-slate-500 dark:text-slate-400">
          Materi praktis untuk pelajar, mahasiswa, dan masyarakat umum: mengenali hoaks,
          memeriksa sumber, menjaga keamanan dan privasi digital.
        </p>
      </div>

      {featured && (
        <Reveal className="mt-10">
          <article className="card grid overflow-hidden lg:grid-cols-2">
            <ArticleVisual article={featured} className="h-56 lg:h-full lg:min-h-72" />
            <div className="flex flex-col justify-center p-6 sm:p-9">
              <span className="chip w-fit bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:ring-amber-500/30">
                <Sparkles className="h-3.5 w-3.5" /> Artikel Pilihan
              </span>
              <Link to={`/edukasi/${featured.id}`} className="mt-4 text-2xl font-extrabold leading-tight tracking-tight transition hover:text-primary sm:text-3xl">
                {featured.title}
              </Link>
              <p className="mt-3 leading-relaxed text-slate-500 dark:text-slate-400">{featured.description}</p>
              <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-400">
                <span>{featured.author}</span>
                <span>{formatDate(featured.publishedAt)}</span>
                <span className="inline-flex items-center gap-1"><Clock className="h-4 w-4" /> {featured.readingMinutes} menit membaca</span>
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link to={`/edukasi/${featured.id}`} className="btn-primary">Baca Artikel</Link>
                <button type="button" className="btn-secondary" onClick={() => toggleBookmark(featured)}>
                  {user && BookmarkService.isBookmarked(user.id, 'article', featured.id) ? 'Tersimpan di Bookmark' : 'Simpan Artikel'}
                </button>
              </div>
            </div>
          </article>
        </Reveal>
      )}

      <div className="mt-10 flex flex-col gap-4">
        <div className="relative max-w-xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <label htmlFor="search-article" className="sr-only">Cari artikel</label>
          <input
            id="search-article"
            type="search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            placeholder="Cari artikel, topik, atau penulis…"
            className="input !py-3.5 !pl-12"
          />
        </div>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Kategori artikel">
          {['Semua', ...ARTICLE_CATEGORIES].map((option) => (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={category === option}
              onClick={() => { setCategory(option); setPage(1); }}
              className={cx(
                'rounded-full px-4 py-2 text-sm font-semibold ring-1 transition active:scale-95',
                category === option
                  ? 'bg-primary text-white ring-primary shadow-soft'
                  : 'bg-white text-slate-600 ring-appborder hover:ring-primary/50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700',
              )}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-sm text-slate-500" aria-live="polite">
        Menampilkan <strong>{filtered.length}</strong> artikel
        {category !== 'Semua' && <> dalam kategori <strong>{category}</strong></>}
        {query.trim() && <> untuk pencarian “<strong>{query.trim()}</strong>”</>}.
      </p>

      {slice.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={Search}
            title="Artikel tidak ditemukan"
            description="Coba kata kunci lain atau pilih kategori yang berbeda."
            action={(
              <button type="button" className="btn-primary" onClick={() => { setQuery(''); setCategory('Semua'); setPage(1); }}>
                Tampilkan Semua Artikel
              </button>
            )}
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {slice.map((article, i) => (
            <Reveal key={article.id} delay={(i % 3) * 0.08}>
              <ArticleCard
                article={article}
                bookmarked={user ? BookmarkService.isBookmarked(user.id, 'article', article.id) : false}
                onToggleBookmark={toggleBookmark}
              />
            </Reveal>
          ))}
        </div>
      )}

      <Pagination page={safePage} totalPages={totalPages} onChange={setPage} />
    </div>
  );
}
