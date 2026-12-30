import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity, BarChart3, BookOpen, Download, FileSearch, LayoutDashboard,
  Link2, MessageSquare, Pencil, Plus, Search, Star, Trash2, Users,
} from 'lucide-react';
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext.jsx';
import {
  Breadcrumb, ConfirmModal, EmptyState, Modal, Pagination, Seo, StatusBadge,
} from '../../components/common/ui.jsx';
import { ARTICLE_CATEGORIES, STATUS } from '../../data/seed.js';
import { AuthService } from '../../services/auth.js';
import { MockDatabaseService } from '../../services/db.js';
import { ArticleService, CheckService, FeedbackService, StatsService } from '../../services/domain.js';
import { ReferenceManagementService } from '../../services/referenceManagement.js';
import { cx, downloadFile, formatDate, paginate, truncate } from '../../utils/helpers.js';

const TABS = [
  { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'articles', label: 'Artikel', icon: BookOpen },
  { id: 'references', label: 'Referensi', icon: Link2 },
  { id: 'users', label: 'Pengguna', icon: Users },
  { id: 'checks', label: 'Pemeriksaan', icon: FileSearch },
  { id: 'feedback', label: 'Feedback', icon: MessageSquare },
  { id: 'logs', label: 'Activity Logs', icon: Activity },
];

const PER_PAGE = 8;
const STATUS_COLORS = ['#10B981', '#F43F5E', '#F59E0B'];

function SearchBox({ value, onChange, placeholder }) {
  return (
    <div className="relative max-w-md flex-1">
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
      <label className="sr-only">{placeholder}</label>
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="input !pl-11" />
    </div>
  );
}

function DataTable({ headers, children, empty }) {
  if (empty) return empty;
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-appborder bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60">
            {headers.map((header) => <th key={header} className="px-4 py-3 font-bold">{header}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-appborder dark:divide-slate-800">{children}</tbody>
      </table>
    </div>
  );
}

const actionBtn = 'inline-flex items-center justify-center rounded-lg p-2 transition active:scale-95';

export default function Admin() {
  const { user, toast } = useApp();
  const [tab, setTab] = useState('overview');
  const [tick, setTick] = useState(0);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('SEMUA');
  const [articleForm, setArticleForm] = useState(null);
  const [referenceForm, setReferenceForm] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const stats = useMemo(() => StatsService.overview(), [tick]);
  const articles = useMemo(() => ArticleService.list(), [tick]);
  const references = useMemo(() => ReferenceManagementService.list(), [tick]);
  const users = useMemo(() => AuthService.listUsers(), [tick]);
  const checks = useMemo(() => CheckService.listAll(), [tick]);
  const feedback = useMemo(() => FeedbackService.list(), [tick]);
  const logs = useMemo(
    () => MockDatabaseService.list('activity_logs')
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [tick],
  );
  const userName = (id) => users.find((u) => u.id === id)?.name || (id === 'guest' ? 'Tamu' : id === 'system' ? 'Sistem' : 'Pengguna');
  const refresh = () => setTick((t) => t + 1);
  const switchTab = (id) => { setTab(id); setQuery(''); setPage(1); setStatusFilter('SEMUA'); };
  const match = (text) => text.toLowerCase().includes(query.trim().toLowerCase());

  const pieData = [
    { name: 'Terverifikasi', value: stats.verified },
    { name: 'Tidak Akurat', value: stats.inaccurate },
    { name: 'Belum Terverifikasi', value: stats.unverified },
  ].filter((d) => d.value > 0);
  const activityData = StatsService.activityByDay(7);
  const sourceData = StatsService.checksBySource();
  const avgRating = feedback.length
    ? (feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length).toFixed(1)
    : '—';

  const exportReport = (format) => {
    const report = {
      aplikasi: 'CekFakta',
      dihasilkanPada: new Date().toISOString(),
      mode: 'demonstrasi (localStorage)',
      statistik: stats,
      pemeriksaan: checks.map((c) => ({
        id: c.id, klaim: c.claim, sumber: c.source, status: c.status,
        keyakinan: c.confidence, pengguna: userName(c.userId), tanggal: c.createdAt,
      })),
      feedback: feedback.map((f) => ({ rating: f.rating, pesan: f.message, tanggal: f.createdAt })),
    };
    if (format === 'json') {
      downloadFile('cekfakta-laporan.json', JSON.stringify(report, null, 2), 'application/json');
    } else {
      const rows = [
        ['id', 'klaim', 'sumber', 'status', 'keyakinan', 'pengguna', 'tanggal'],
        ...report.pemeriksaan.map((c) => [c.id, `"${c.klaim.replaceAll('"', '""')}"`, c.sumber, c.status, c.keyakinan, c.pengguna, c.tanggal]),
      ];
      downloadFile('cekfakta-laporan-pemeriksaan.csv', rows.map((r) => r.join(',')).join('\n'), 'text/csv;charset=utf-8');
    }
    toast(`Laporan ${format.toUpperCase()} berhasil diunduh.`);
  };

  const saveArticle = (e) => {
    e.preventDefault();
    if (articleForm.title.trim().length < 8) { toast('Judul artikel minimal 8 karakter.', 'error'); return; }
    if (articleForm.description.trim().length < 20) { toast('Deskripsi artikel minimal 20 karakter.', 'error'); return; }
    if (articleForm.body.trim().length < 80) { toast('Isi artikel minimal 80 karakter.', 'error'); return; }
    if (articleForm.id) ArticleService.update(articleForm.id, articleForm, user.id);
    else ArticleService.create(articleForm, user.id);
    toast(articleForm.id ? 'Artikel berhasil diperbarui.' : 'Artikel baru berhasil ditambahkan.');
    setArticleForm(null);
    refresh();
  };

  const saveReference = (e) => {
    e.preventDefault();
    if (!/^https?:\/\/.+\..+/.test(referenceForm.url.trim())) {
      toast('URL referensi harus valid dan diawali http:// atau https://', 'error');
      return;
    }
    if (referenceForm.id) ReferenceManagementService.update(referenceForm.id, referenceForm, user.id);
    else ReferenceManagementService.create(referenceForm, user.id);
    toast(referenceForm.id ? 'Referensi berhasil diperbarui.' : 'Referensi baru berhasil ditambahkan.');
    setReferenceForm(null);
    refresh();
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const { kind, id } = pendingDelete;
    if (kind === 'article') ArticleService.remove(id, user.id);
    if (kind === 'reference') ReferenceManagementService.remove(id, user.id);
    if (kind === 'check') CheckService.remove(id, 'admin');
    if (kind === 'feedback') FeedbackService.remove(id, user.id);
    toast('Data berhasil dihapus.', 'info');
    setPendingDelete(null);
    refresh();
  };

  const statCards = [
    { label: 'Total pengguna', value: stats.totalUsers, icon: Users },
    { label: 'Total pemeriksaan', value: stats.totalChecks, icon: FileSearch },
    { label: 'Terverifikasi', value: stats.verified, icon: BarChart3, color: 'text-emerald-500' },
    { label: 'Tidak akurat', value: stats.inaccurate, icon: BarChart3, color: 'text-rose-500' },
    { label: 'Belum terverifikasi', value: stats.unverified, icon: BarChart3, color: 'text-amber-500' },
    { label: 'Rata-rata rating feedback', value: avgRating, icon: Star, color: 'text-amber-500' },
  ];

  const renderOverview = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {statCards.map((stat) => (
          <div key={stat.label} className="card p-5">
            <stat.icon className={cx('h-6 w-6', stat.color || 'text-primary')} />
            <span className="mt-3 block text-2xl font-extrabold">{stat.value}</span>
            <span className="block text-xs font-medium text-slate-500">{stat.label}</span>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="font-extrabold">Aktivitas Pemeriksaan (7 Hari Terakhir)</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="pemeriksaan" name="Pemeriksaan" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="card p-6">
          <h2 className="font-extrabold">Distribusi Status Pemeriksaan</h2>
          {pieData.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">Belum ada pemeriksaan. Grafik akan muncul setelah pengguna memeriksa klaim.</p>
          ) : (
            <div className="mt-2 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                    {pieData.map((entry, i) => <Cell key={entry.name} fill={STATUS_COLORS[i % STATUS_COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      <section className="card p-6">
        <h2 className="font-extrabold">Kategori Sumber Klaim</h2>
        {sourceData.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">Belum ada data sumber klaim.</p>
        ) : (
          <div className="mt-4 flex flex-wrap gap-2">
            {sourceData.map((source) => (
              <span key={source.name} className="chip bg-blue-50 px-4 py-2 text-sm text-primary ring-blue-200 dark:bg-blue-500/10 dark:ring-blue-500/30">
                {source.name}: <strong>{source.value}</strong>
              </span>
            ))}
          </div>
        )}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-appborder pt-5 dark:border-slate-800">
          <button type="button" className="btn-primary" onClick={() => exportReport('json')}>
            <Download className="h-4 w-4" /> Export Laporan JSON
          </button>
          <button type="button" className="btn-secondary" onClick={() => exportReport('csv')}>
            <Download className="h-4 w-4" /> Export Pemeriksaan CSV
          </button>
        </div>
      </section>
    </div>
  );

  const paged = (items) => paginate(items, page, PER_PAGE);

  const renderArticles = () => {
    const filtered = articles.filter((a) => match(`${a.title} ${a.category} ${a.author}`));
    const { slice, totalPages, page: safePage } = paged(filtered);
    return (
      <div>
        <div className="mb-4 flex flex-wrap gap-3">
          <SearchBox value={query} onChange={(v) => { setQuery(v); setPage(1); }} placeholder="Cari artikel…" />
          <button
            type="button" className="btn-primary"
            onClick={() => setArticleForm({
              title: '', category: ARTICLE_CATEGORIES[0], author: 'Tim Literasi CekFakta',
              description: '', body: '', readingMinutes: 4, featured: false,
            })}
          >
            <Plus className="h-4 w-4" /> Tambah Artikel
          </button>
        </div>
        <DataTable
          headers={['Judul', 'Kategori', 'Penulis', 'Tanggal', 'Aksi']}
          empty={slice.length === 0 && <EmptyState icon={BookOpen} title="Artikel tidak ditemukan" description="Ubah kata pencarian atau tambah artikel baru." />}
        >
          {slice.map((article) => (
            <tr key={article.id} className="transition hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <td className="px-4 py-3.5 font-semibold">
                <Link to={`/edukasi/${article.id}`} className="hover:text-primary">{truncate(article.title, 60)}</Link>
                {article.featured && <span className="chip ml-2 bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:ring-amber-500/30">Pilihan</span>}
              </td>
              <td className="px-4 py-3.5 text-slate-500">{article.category}</td>
              <td className="px-4 py-3.5 text-slate-500">{article.author}</td>
              <td className="px-4 py-3.5 text-slate-500">{formatDate(article.publishedAt)}</td>
              <td className="px-4 py-3.5">
                <div className="flex gap-1">
                  <button
                    type="button" aria-label="Edit artikel"
                    className={cx(actionBtn, 'text-primary hover:bg-blue-50 dark:hover:bg-blue-500/10')}
                    onClick={() => setArticleForm({ ...article, body: (article.body || []).join('\n\n') })}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button" aria-label="Hapus artikel"
                    className={cx(actionBtn, 'text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10')}
                    onClick={() => setPendingDelete({ kind: 'article', id: article.id, label: `artikel “${truncate(article.title, 50)}”` })}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
        <Pagination page={safePage} totalPages={totalPages} onChange={setPage} />
      </div>
    );
  };

  const renderReferences = () => {
    const filtered = references.filter((r) => match(`${r.name} ${r.title} ${r.category}`));
    const { slice, totalPages, page: safePage } = paged(filtered);
    return (
      <div>
        <div className="mb-4 flex flex-wrap gap-3">
          <SearchBox value={query} onChange={(v) => { setQuery(v); setPage(1); }} placeholder="Cari referensi…" />
          <button
            type="button" className="btn-primary"
            onClick={() => setReferenceForm({ name: '', title: '', url: '', summary: '', category: 'Umum', credibility: 80, publishedAt: '' })}
          >
            <Plus className="h-4 w-4" /> Tambah Referensi
          </button>
        </div>
        <DataTable
          headers={['Sumber', 'Kategori', 'Kredibilitas', 'URL', 'Aksi']}
          empty={slice.length === 0 && <EmptyState icon={Link2} title="Referensi tidak ditemukan" description="Ubah kata pencarian atau tambah referensi baru." />}
        >
          {slice.map((ref) => (
            <tr key={ref.id} className="transition hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <td className="px-4 py-3.5">
                <span className="font-semibold">{ref.name}</span>
                <span className="block text-xs text-slate-400">{truncate(ref.title, 70)}</span>
              </td>
              <td className="px-4 py-3.5 text-slate-500">{ref.category}</td>
              <td className="px-4 py-3.5 font-bold">{ref.credibility}/100</td>
              <td className="max-w-52 truncate px-4 py-3.5">
                <a href={ref.url} target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">{ref.url}</a>
              </td>
              <td className="px-4 py-3.5">
                <div className="flex gap-1">
                  <button
                    type="button" aria-label="Edit referensi"
                    className={cx(actionBtn, 'text-primary hover:bg-blue-50 dark:hover:bg-blue-500/10')}
                    onClick={() => setReferenceForm({ ...ref, publishedAt: ref.publishedAt || '' })}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button" aria-label="Hapus referensi"
                    className={cx(actionBtn, 'text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10')}
                    onClick={() => setPendingDelete({ kind: 'reference', id: ref.id, label: `referensi ${ref.name}` })}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
        <Pagination page={safePage} totalPages={totalPages} onChange={setPage} />
      </div>
    );
  };

  const renderUsers = () => {
    const filtered = users.filter((u) => match(`${u.name} ${u.email} ${u.role}`));
    const { slice, totalPages, page: safePage } = paged(filtered);
    return (
      <div>
        <div className="mb-4"><SearchBox value={query} onChange={(v) => { setQuery(v); setPage(1); }} placeholder="Cari pengguna…" /></div>
        <DataTable
          headers={['Nama', 'Email', 'Peran', 'Pemeriksaan', 'Bergabung']}
          empty={slice.length === 0 && <EmptyState icon={Users} title="Pengguna tidak ditemukan" description="Ubah kata pencarian Anda." />}
        >
          {slice.map((u) => (
            <tr key={u.id} className="transition hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <td className="px-4 py-3.5 font-semibold">{u.name}</td>
              <td className="px-4 py-3.5 text-slate-500">{u.email}</td>
              <td className="px-4 py-3.5">
                <span className={cx('chip', u.role === 'admin'
                  ? 'bg-blue-50 text-primary ring-blue-200 dark:bg-blue-500/10 dark:ring-blue-500/30'
                  : 'bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700')}>
                  {u.role === 'admin' ? 'Administrator' : 'Pengguna'}
                </span>
              </td>
              <td className="px-4 py-3.5 font-bold">{checks.filter((c) => c.userId === u.id).length}</td>
              <td className="px-4 py-3.5 text-slate-500">{formatDate(u.createdAt)}</td>
            </tr>
          ))}
        </DataTable>
        <Pagination page={safePage} totalPages={totalPages} onChange={setPage} />
      </div>
    );
  };

  const renderChecks = () => {
    const filtered = checks.filter((c) =>
      (statusFilter === 'SEMUA' || c.status === statusFilter)
      && match(`${c.claim} ${c.source} ${userName(c.userId)}`));
    const { slice, totalPages, page: safePage } = paged(filtered);
    return (
      <div>
        <div className="mb-4 flex flex-wrap gap-3">
          <SearchBox value={query} onChange={(v) => { setQuery(v); setPage(1); }} placeholder="Cari klaim atau pengguna…" />
          <label className="sr-only" htmlFor="admin-status-filter">Filter status</label>
          <select
            id="admin-status-filter" value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="input sm:w-52"
          >
            <option value="SEMUA">Semua Status</option>
            {Object.values(STATUS).map((meta) => <option key={meta.key} value={meta.key}>{meta.label}</option>)}
          </select>
          <button type="button" className="btn-secondary" onClick={() => exportReport('csv')}>
            <Download className="h-4 w-4" /> Export CSV
          </button>
        </div>
        <DataTable
          headers={['Klaim', 'Pengguna', 'Sumber', 'Status', 'Tanggal', 'Aksi']}
          empty={slice.length === 0 && <EmptyState icon={FileSearch} title="Pemeriksaan tidak ditemukan" description="Belum ada pemeriksaan yang cocok dengan filter." />}
        >
          {slice.map((check) => (
            <tr key={check.id} className="transition hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <td className="max-w-xs px-4 py-3.5 font-medium">
                <Link to={`/hasil/${check.id}`} className="hover:text-primary">“{truncate(check.claim, 80)}”</Link>
                <span className="block text-xs text-slate-400">Keyakinan {check.confidence}%</span>
              </td>
              <td className="px-4 py-3.5 text-slate-500">{userName(check.userId)}</td>
              <td className="px-4 py-3.5 text-slate-500">{check.source}</td>
              <td className="px-4 py-3.5"><StatusBadge status={check.status} /></td>
              <td className="px-4 py-3.5 text-slate-500">{formatDate(check.createdAt)}</td>
              <td className="px-4 py-3.5">
                <button
                  type="button" aria-label="Hapus pemeriksaan"
                  className={cx(actionBtn, 'text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10')}
                  onClick={() => setPendingDelete({ kind: 'check', id: check.id, label: 'pemeriksaan ini' })}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </td>
            </tr>
          ))}
        </DataTable>
        <Pagination page={safePage} totalPages={totalPages} onChange={setPage} />
      </div>
    );
  };

  const renderFeedback = () => {
    const filtered = feedback.filter((f) => match(`${f.message} ${userName(f.userId)}`));
    const { slice, totalPages, page: safePage } = paged(filtered);
    return (
      <div>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <SearchBox value={query} onChange={(v) => { setQuery(v); setPage(1); }} placeholder="Cari feedback…" />
          <span className="chip bg-amber-50 px-4 py-2 text-sm text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:ring-amber-500/30">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> Rata-rata {avgRating}/5 dari {feedback.length} feedback
          </span>
        </div>
        <DataTable
          headers={['Pengguna', 'Rating', 'Pesan', 'Tanggal', 'Aksi']}
          empty={slice.length === 0 && <EmptyState icon={MessageSquare} title="Belum ada feedback" description="Feedback pengguna atas hasil pemeriksaan akan muncul di sini." />}
        >
          {slice.map((entry) => (
            <tr key={entry.id} className="transition hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <td className="px-4 py-3.5 font-semibold">{userName(entry.userId)}</td>
              <td className="px-4 py-3.5">
                <span className="inline-flex items-center gap-1 font-bold">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {entry.rating}/5
                </span>
              </td>
              <td className="max-w-sm px-4 py-3.5 text-slate-600 dark:text-slate-300">{truncate(entry.message, 140)}</td>
              <td className="px-4 py-3.5 text-slate-500">{formatDate(entry.createdAt, true)}</td>
              <td className="px-4 py-3.5">
                <button
                  type="button" aria-label="Hapus feedback"
                  className={cx(actionBtn, 'text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10')}
                  onClick={() => setPendingDelete({ kind: 'feedback', id: entry.id, label: 'feedback ini' })}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </td>
            </tr>
          ))}
        </DataTable>
        <Pagination page={safePage} totalPages={totalPages} onChange={setPage} />
      </div>
    );
  };

  const renderLogs = () => {
    const filtered = logs.filter((log) => match(`${log.action} ${userName(log.userId)}`));
    const { slice, totalPages, page: safePage } = paged(filtered);
    return (
      <div>
        <div className="mb-4"><SearchBox value={query} onChange={(v) => { setQuery(v); setPage(1); }} placeholder="Cari aktivitas…" /></div>
        <DataTable
          headers={['Waktu', 'Pengguna', 'Aktivitas']}
          empty={slice.length === 0 && <EmptyState icon={Activity} title="Log tidak ditemukan" description="Ubah kata pencarian Anda." />}
        >
          {slice.map((log) => (
            <tr key={log.id} className="transition hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <td className="whitespace-nowrap px-4 py-3.5 text-slate-500">{formatDate(log.createdAt, true)}</td>
              <td className="px-4 py-3.5 font-semibold">{userName(log.userId)}</td>
              <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{log.action}</td>
            </tr>
          ))}
        </DataTable>
        <Pagination page={safePage} totalPages={totalPages} onChange={setPage} />
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Seo title="Dashboard Admin" description="Dashboard administrator CekFakta: statistik, CRUD artikel dan referensi, pengguna, pemeriksaan, feedback, dan log aktivitas." />
      <Breadcrumb items={[{ label: 'Beranda', to: '/' }, { label: 'Dashboard Admin' }]} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="chip bg-blue-50 text-primary ring-blue-200 dark:bg-blue-500/10 dark:ring-blue-500/30">
            <LayoutDashboard className="h-3.5 w-3.5" /> Area Administrator
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight">Dashboard Admin</h1>
          <p className="mt-1.5 text-slate-500 dark:text-slate-400">
            Selamat datang, {user.name}. Kelola konten, referensi, dan pantau aktivitas CekFakta.
          </p>
        </div>
        <button type="button" className="btn-secondary" onClick={() => exportReport('json')}>
          <Download className="h-4 w-4" /> Export Laporan
        </button>
      </div>

      <div className="mt-7 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Menu admin">
        {TABS.map((item) => (
          <button
            key={item.id} type="button" role="tab" aria-selected={tab === item.id}
            onClick={() => switchTab(item.id)}
            className={cx(
              'inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold ring-1 transition active:scale-95',
              tab === item.id
                ? 'bg-primary text-white ring-primary shadow-soft'
                : 'bg-white text-slate-600 ring-appborder hover:ring-primary/50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700',
            )}
          >
            <item.icon className="h-4 w-4" /> {item.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === 'overview' && renderOverview()}
        {tab === 'articles' && renderArticles()}
        {tab === 'references' && renderReferences()}
        {tab === 'users' && renderUsers()}
        {tab === 'checks' && renderChecks()}
        {tab === 'feedback' && renderFeedback()}
        {tab === 'logs' && renderLogs()}
      </div>

      {/* Modal artikel */}
      <Modal
        open={Boolean(articleForm)}
        onClose={() => setArticleForm(null)}
        title={articleForm?.id ? 'Edit Artikel Edukasi' : 'Tambah Artikel Edukasi'}
        wide
      >
        {articleForm && (
          <form onSubmit={saveArticle} className="space-y-4">
            <div>
              <label htmlFor="article-title" className="label">Judul Artikel</label>
              <input id="article-title" className="input" required value={articleForm.title}
                onChange={(e) => setArticleForm({ ...articleForm, title: e.target.value })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="article-category" className="label">Kategori</label>
                <select id="article-category" className="input" value={articleForm.category}
                  onChange={(e) => setArticleForm({ ...articleForm, category: e.target.value })}>
                  {ARTICLE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="article-author" className="label">Penulis</label>
                <input id="article-author" className="input" required value={articleForm.author}
                  onChange={(e) => setArticleForm({ ...articleForm, author: e.target.value })} />
              </div>
              <div>
                <label htmlFor="article-minutes" className="label">Waktu Baca (menit)</label>
                <input id="article-minutes" type="number" min="1" max="30" className="input" value={articleForm.readingMinutes}
                  onChange={(e) => setArticleForm({ ...articleForm, readingMinutes: e.target.value })} />
              </div>
            </div>
            <div>
              <label htmlFor="article-description" className="label">Deskripsi Singkat</label>
              <textarea id="article-description" rows={2} className="input resize-y" required value={articleForm.description}
                onChange={(e) => setArticleForm({ ...articleForm, description: e.target.value })} />
            </div>
            <div>
              <label htmlFor="article-body" className="label">Isi Artikel</label>
              <textarea id="article-body" rows={8} className="input resize-y" required value={articleForm.body}
                placeholder="Tulis isi artikel. Pisahkan paragraf dengan baris kosong."
                onChange={(e) => setArticleForm({ ...articleForm, body: e.target.value })} />
              <p className="mt-1.5 text-xs text-slate-400">Pisahkan antar-paragraf dengan satu baris kosong.</p>
            </div>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium">
              <input type="checkbox" checked={Boolean(articleForm.featured)}
                onChange={(e) => setArticleForm({ ...articleForm, featured: e.target.checked })}
                className="h-4 w-4 rounded accent-[#1D4ED8]" />
              Jadikan artikel pilihan (featured)
            </label>
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" className="btn-secondary" onClick={() => setArticleForm(null)}>Batal</button>
              <button type="submit" className="btn-primary">{articleForm.id ? 'Simpan Perubahan' : 'Tambah Artikel'}</button>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal referensi */}
      <Modal
        open={Boolean(referenceForm)}
        onClose={() => setReferenceForm(null)}
        title={referenceForm?.id ? 'Edit Referensi' : 'Tambah Referensi'}
        wide
      >
        {referenceForm && (
          <form onSubmit={saveReference} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ref-name" className="label">Nama Media / Lembaga</label>
                <input id="ref-name" className="input" required value={referenceForm.name}
                  onChange={(e) => setReferenceForm({ ...referenceForm, name: e.target.value })} />
              </div>
              <div>
                <label htmlFor="ref-category" className="label">Kategori</label>
                <input id="ref-category" className="input" required value={referenceForm.category}
                  onChange={(e) => setReferenceForm({ ...referenceForm, category: e.target.value })} />
              </div>
            </div>
            <div>
              <label htmlFor="ref-title" className="label">Judul / Deskripsi Halaman</label>
              <input id="ref-title" className="input" required value={referenceForm.title}
                onChange={(e) => setReferenceForm({ ...referenceForm, title: e.target.value })} />
            </div>
            <div>
              <label htmlFor="ref-url" className="label">URL Resmi</label>
              <input id="ref-url" type="url" className="input" required placeholder="https://…" value={referenceForm.url}
                onChange={(e) => setReferenceForm({ ...referenceForm, url: e.target.value })} />
              <p className="mt-1.5 text-xs text-slate-400">Gunakan URL asli yang dapat dibuka. Jangan membuat referensi palsu.</p>
            </div>
            <div>
              <label htmlFor="ref-summary" className="label">Ringkasan</label>
              <textarea id="ref-summary" rows={2} className="input resize-y" required value={referenceForm.summary}
                onChange={(e) => setReferenceForm({ ...referenceForm, summary: e.target.value })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ref-credibility" className="label">Skor Kredibilitas (0–100)</label>
                <input id="ref-credibility" type="number" min="0" max="100" className="input" value={referenceForm.credibility}
                  onChange={(e) => setReferenceForm({ ...referenceForm, credibility: e.target.value })} />
              </div>
              <div>
                <label htmlFor="ref-date" className="label">Tanggal Publikasi (opsional)</label>
                <input id="ref-date" type="date" className="input" value={referenceForm.publishedAt || ''}
                  onChange={(e) => setReferenceForm({ ...referenceForm, publishedAt: e.target.value })} />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" className="btn-secondary" onClick={() => setReferenceForm(null)}>Batal</button>
              <button type="submit" className="btn-primary">{referenceForm.id ? 'Simpan Perubahan' : 'Tambah Referensi'}</button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmModal
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
        title="Konfirmasi Penghapusan"
        message={pendingDelete ? `Anda akan menghapus ${pendingDelete.label} secara permanen. Tindakan ini tidak dapat dibatalkan.` : ''}
      />
    </div>
  );
}
