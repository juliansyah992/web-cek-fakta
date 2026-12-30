import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Bookmark, BookmarkCheck, CalendarDays, Clock, Link2, MessageCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import {
  ArticleCard, ArticleVisual, Breadcrumb, EmptyState, Reveal, Seo,
} from '../../components/common/ui.jsx';
import { ArticleService, BookmarkService } from '../../services/domain.js';
import { copyText, formatDate, initials } from '../../utils/helpers.js';

export default function ArticleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, toast } = useApp();
  const article = useMemo(() => ArticleService.get(id), [id]);
  const [tick, setTick] = useState(0);

  const related = useMemo(() => {
    if (!article) return [];
    const all = ArticleService.list().filter((a) => a.id !== article.id);
    return [
      ...all.filter((a) => a.category === article.category),
      ...all.filter((a) => a.category !== article.category),
    ].slice(0, 3);
  }, [article, tick]);

  if (!article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Seo title="Artikel Tidak Ditemukan" />
        <EmptyState
          title="Artikel tidak ditemukan"
          description="Artikel mungkin telah dihapus oleh admin atau tautannya tidak berlaku."
          action={<Link to="/edukasi" className="btn-primary">Kembali ke Edukasi</Link>}
        />
      </div>
    );
  }

  const bookmarked = user ? BookmarkService.isBookmarked(user.id, 'article', article.id) : false;
  const articleUrl = `${window.location.origin}/edukasi/${article.id}`;

  const toggleBookmark = (target = article) => {
    if (!user) {
      toast('Masuk terlebih dahulu untuk menyimpan artikel.', 'info');
      navigate('/login');
      return;
    }
    const saved = BookmarkService.toggle(user.id, 'article', target.id);
    setTick((t) => t + 1);
    toast(saved ? 'Artikel disimpan ke bookmark.' : 'Bookmark artikel dihapus.', 'info');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Seo title={article.title} description={article.description} />
      <Breadcrumb items={[
        { label: 'Beranda', to: '/' },
        { label: 'Edukasi', to: '/edukasi' },
        { label: article.category },
      ]} />

      <motion.article initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <span className="chip bg-blue-50 text-primary ring-blue-200 dark:bg-blue-500/10 dark:ring-blue-500/30">{article.category}</span>
        <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{article.title}</h1>
        <p className="mt-3 text-lg leading-relaxed text-slate-500 dark:text-slate-400">{article.description}</p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-appborder py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-emerald-500 text-sm font-bold text-white">
              {initials(article.author)}
            </span>
            <div>
              <p className="text-sm font-bold">{article.author}</p>
              <p className="flex flex-wrap gap-x-3 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> {formatDate(article.publishedAt)}</span>
                <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {article.readingMinutes} menit membaca</span>
              </p>
            </div>
          </div>
          <div className="no-print flex flex-wrap gap-2">
            <button type="button" className="btn-secondary !px-3.5 !py-2" onClick={() => toggleBookmark()}>
              {bookmarked ? <BookmarkCheck className="h-4 w-4 text-primary" /> : <Bookmark className="h-4 w-4" />}
              {bookmarked ? 'Tersimpan' : 'Simpan'}
            </button>
            <a
              className="btn-secondary !px-3.5 !py-2"
              href={`https://wa.me/?text=${encodeURIComponent(`${article.title} — ${article.description}\n${articleUrl}`)}`}
              target="_blank" rel="noreferrer"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600" /> WhatsApp
            </a>
            <button
              type="button" className="btn-secondary !px-3.5 !py-2"
              onClick={async () => toast(await copyText(articleUrl) ? 'Tautan artikel disalin.' : 'Gagal menyalin tautan.', 'info')}
            >
              <Link2 className="h-4 w-4" /> Salin Tautan
            </button>
          </div>
        </div>

        <ArticleVisual article={article} className="mt-7 h-64 rounded-[2rem] shadow-soft sm:h-80" />

        <div className="mt-8 space-y-5 text-[1.05rem] leading-[1.85] text-slate-700 dark:text-slate-200">
          {(Array.isArray(article.body) ? article.body : [article.body]).map((paragraph, i) => (
            <p key={i} className={i === 0 ? 'text-lg font-medium text-slate-800 dark:text-slate-100' : undefined}>
              {paragraph}
            </p>
          ))}
        </div>

        <div className="mt-10 rounded-[2rem] bg-gradient-to-br from-primary to-emerald-600 p-7 text-white shadow-lift">
          <h2 className="text-xl font-extrabold">Praktikkan Sekarang</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-blue-100">
            Ada klaim mencurigakan yang baru Anda terima? Periksa dengan CekFakta sebelum meneruskannya.
          </p>
          <Link to="/cek-fakta" className="btn-primary mt-4 !bg-white !text-primary hover:!bg-blue-50">
            Periksa Klaim Sekarang
          </Link>
        </div>

        <Link to="/edukasi" className="btn-ghost mt-8">
          <ArrowLeft className="h-4 w-4" /> Kembali ke Semua Artikel
        </Link>
      </motion.article>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl font-extrabold tracking-tight">Artikel Terkait</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" key={tick}>
            {related.map((item, i) => (
              <Reveal key={item.id} delay={i * 0.08}>
                <ArticleCard
                  article={item}
                  bookmarked={user ? BookmarkService.isBookmarked(user.id, 'article', item.id) : false}
                  onToggleBookmark={toggleBookmark}
                />
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
