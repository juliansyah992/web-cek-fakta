import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity, Bookmark, CalendarDays, FileSearch, LogOut, Mail, Pencil,
  ShieldCheck, Trophy,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { Breadcrumb, Modal, Seo, StatusBadge } from '../../components/common/ui.jsx';
import { AuthService } from '../../services/auth.js';
import { MockDatabaseService } from '../../services/db.js';
import { BookmarkService, CheckService, QuizService } from '../../services/domain.js';
import { formatDate, initials, truncate } from '../../utils/helpers.js';

export default function Profile() {
  const { user, setUser, logout, toast } = useApp();
  const navigate = useNavigate();
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [error, setError] = useState('');

  const checks = useMemo(() => CheckService.listForUser(user.id), [user.id]);
  const bookmarks = useMemo(() => BookmarkService.listForUser(user.id), [user.id]);
  const quizScores = useMemo(() => QuizService.listForUser(user.id), [user.id]);
  const activities = useMemo(
    () => MockDatabaseService.list('activity_logs')
      .filter((log) => log.userId === user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 8),
    [user.id],
  );
  const bestQuiz = quizScores.reduce((best, q) => Math.max(best, q.score), 0);

  const saveProfile = (e) => {
    e.preventDefault();
    try {
      const updated = AuthService.updateProfile(user.id, { name });
      setUser(updated);
      setEditOpen(false);
      toast('Profil berhasil diperbarui.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogout = () => {
    logout();
    toast('Anda telah keluar. Sampai jumpa!', 'info');
    navigate('/');
  };

  const stats = [
    { icon: FileSearch, label: 'Total pemeriksaan', value: checks.length, to: '/riwayat' },
    { icon: Bookmark, label: 'Total bookmark', value: bookmarks.length, to: '/bookmark' },
    { icon: Trophy, label: 'Skor kuis terbaik', value: quizScores.length ? `${bestQuiz}/${quizScores[0].total}` : '—', to: '/kuis' },
    { icon: ShieldCheck, label: 'Peran akun', value: user.role === 'admin' ? 'Admin' : 'Pengguna', to: user.role === 'admin' ? '/admin' : '/profil' },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Seo title="Profil Saya" description="Profil, statistik pemeriksaan, bookmark, dan aktivitas akun CekFakta Anda." />
      <Breadcrumb items={[{ label: 'Beranda', to: '/' }, { label: 'Profil' }]} />

      <section className="card overflow-hidden">
        <div className="h-28 bg-gradient-to-r from-primary via-secondary to-emerald-500" aria-hidden="true" />
        <div className="px-6 pb-7 sm:px-8">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
            <span
              className="flex h-24 w-24 items-center justify-center rounded-[1.75rem] text-3xl font-extrabold text-white ring-4 ring-white dark:ring-slate-900"
              style={{ backgroundColor: user.avatarColor || '#2563EB' }}
              aria-hidden="true"
            >
              {initials(user.name)}
            </span>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-secondary" onClick={() => { setName(user.name); setError(''); setEditOpen(true); }}>
                <Pencil className="h-4 w-4" /> Edit Profil
              </button>
              <button
                type="button" onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-5 py-3 text-sm font-semibold text-rose-600 ring-1 ring-rose-200 transition hover:bg-rose-100 active:scale-[0.98] dark:bg-rose-500/10 dark:ring-rose-500/30"
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </div>
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">{user.name}</h1>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1.5"><Mail className="h-4 w-4" /> {user.email}</span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4" /> Bergabung sejak {formatDate(user.createdAt)}
            </span>
            <span className="chip bg-blue-50 text-primary ring-blue-200 dark:bg-blue-500/10 dark:ring-blue-500/30">
              {user.role === 'admin' ? 'Administrator' : 'Pengguna Terdaftar'}
            </span>
          </div>
        </div>
      </section>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} to={stat.to} className="card p-5 transition hover:-translate-y-1 hover:shadow-lift">
            <stat.icon className="h-6 w-6 text-primary" />
            <span className="mt-3 block text-2xl font-extrabold">{stat.value}</span>
            <span className="block text-xs font-medium text-slate-500">{stat.label}</span>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card p-6 sm:p-7">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Pemeriksaan Terakhir</h2>
            <Link to="/riwayat" className="text-sm font-bold text-primary hover:underline">Lihat semua</Link>
          </div>
          {checks.length === 0 ? (
            <div className="mt-4">
              <p className="text-sm text-slate-500">Anda belum pernah memeriksa klaim.</p>
              <Link to="/cek-fakta" className="btn-primary mt-4">Periksa Klaim Pertama</Link>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {checks.slice(0, 4).map((check) => (
                <li key={check.id}>
                  <Link to={`/hasil/${check.id}`} className="block rounded-2xl bg-slate-50 p-4 ring-1 ring-appborder transition hover:ring-primary/40 dark:bg-slate-800/60 dark:ring-slate-800">
                    <StatusBadge status={check.status} />
                    <p className="mt-2 text-sm font-semibold leading-snug">“{truncate(check.claim, 110)}”</p>
                    <p className="mt-1 text-xs text-slate-400">{formatDate(check.createdAt, true)} · Keyakinan {check.confidence}%</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-6 sm:p-7">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <Activity className="h-5 w-5 text-primary" /> Riwayat Aktivitas
          </h2>
          {activities.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">Belum ada aktivitas tercatat.</p>
          ) : (
            <ol className="relative mt-5 space-y-4 border-l-2 border-slate-100 pl-5 dark:border-slate-800">
              {activities.map((activity) => (
                <li key={activity.id} className="relative">
                  <span className="absolute -left-[1.65rem] top-1 h-3 w-3 rounded-full bg-primary ring-4 ring-blue-50 dark:ring-blue-500/10" />
                  <p className="text-sm font-medium leading-snug">{activity.action}</p>
                  <p className="text-xs text-slate-400">{formatDate(activity.createdAt, true)}</p>
                </li>
              ))}
            </ol>
          )}
          {quizScores.length > 0 && (
            <div className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-200 dark:ring-amber-500/30">
              <strong>Riwayat skor kuis:</strong>{' '}
              {quizScores.slice(0, 5).map((q) => `${q.score}/${q.total}`).join(' · ')}
            </div>
          )}
        </section>
      </div>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Profil">
        <form onSubmit={saveProfile} className="space-y-4">
          <div>
            <label htmlFor="edit-name" className="label">Nama Lengkap</label>
            <input
              id="edit-name" type="text" value={name} required
              onChange={(e) => { setName(e.target.value); setError(''); }}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="edit-email" className="label">Email</label>
            <input id="edit-email" type="email" value={user.email} disabled className="input opacity-60" />
            <p className="mt-1.5 text-xs text-slate-400">Email tidak dapat diubah pada mode simulasi.</p>
          </div>
          {error && <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" role="alert">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setEditOpen(false)}>Batal</button>
            <button type="submit" className="btn-primary">Simpan Perubahan</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
