import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell, Bookmark, ChevronDown, History, LayoutDashboard, LogOut, Menu,
  Moon, ShieldCheck, Sun, Trophy, User, X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { cx, formatDate, initials } from '../../utils/helpers.js';

const LINKS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/cek-fakta', label: 'Cek Fakta' },
  { to: '/edukasi', label: 'Edukasi' },
  { to: '/kuis', label: 'Kuis' },
  { to: '/riwayat', label: 'Riwayat' },
  { to: '/tentang', label: 'Tentang Kami' },
];

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="CekFakta — Beranda">
      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-emerald-500 text-white shadow-soft">
        <ShieldCheck className="h-5.5 w-5.5" strokeWidth={2.4} />
      </span>
      <span className="leading-none">
        <span className="block text-lg font-extrabold tracking-tight">Cek<span className="text-primary">Fakta</span></span>
        <span className="block text-[10px] font-semibold uppercase tracking-widest text-slate-400">Periksa Sebelum Percaya</span>
      </span>
    </Link>
  );
}

export default function Navbar() {
  const { user, isAdmin, theme, toggleTheme, logout, toast, notifications, unreadCount, markNotificationsRead } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    setMobileOpen(false);
    toast('Anda telah keluar. Sampai jumpa!', 'info');
    navigate('/');
  };

  const linkClass = ({ isActive }) => cx(
    'rounded-xl px-3.5 py-2 text-sm font-semibold transition',
    isActive
      ? 'bg-blue-50 text-primary dark:bg-blue-500/10'
      : 'text-slate-600 hover:bg-slate-100 hover:text-navy dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white',
  );

  return (
    <header className="glass sticky top-0 z-50 border-b border-appborder/70 dark:border-slate-800">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink to="/admin" className={linkClass}>
              <span className="inline-flex items-center gap-1.5"><LayoutDashboard className="h-4 w-4" /> Admin</span>
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-1.5" ref={menuRef}>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            className="rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-navy dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {user && (
            <div className="relative">
              <button
                type="button"
                aria-label="Notifikasi"
                onClick={() => { setNotifOpen((v) => !v); setMenuOpen(false); }}
                className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-navy dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>
              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
                    className="card absolute right-0 top-12 w-80 max-w-[calc(100vw-2rem)] p-3"
                  >
                    <div className="mb-2 flex items-center justify-between px-1">
                      <span className="text-sm font-bold">Notifikasi</span>
                      <button type="button" className="text-xs font-semibold text-primary hover:underline" onClick={markNotificationsRead}>
                        Tandai dibaca
                      </button>
                    </div>
                    {notifications.length === 0 ? (
                      <p className="px-1 py-4 text-sm text-slate-500">Belum ada notifikasi. Hasil pemeriksaan dan feedback akan muncul di sini.</p>
                    ) : (
                      <ul className="max-h-72 space-y-1 overflow-y-auto">
                        {notifications.slice(0, 8).map((n) => (
                          <li key={n.id} className={cx('rounded-xl px-3 py-2.5', !n.read && 'bg-blue-50 dark:bg-blue-500/10')}>
                            <p className="text-sm font-semibold">{n.title}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{n.message}</p>
                            <p className="mt-0.5 text-[11px] text-slate-400">{formatDate(n.createdAt, true)}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {user ? (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => { setMenuOpen((v) => !v); setNotifOpen(false); }}
                className="flex items-center gap-2 rounded-xl py-1.5 pl-1.5 pr-2.5 transition hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-haspopup="menu" aria-expanded={menuOpen}
              >
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold text-white"
                  style={{ backgroundColor: user.avatarColor || '#2563EB' }}
                >
                  {initials(user.name)}
                </span>
                <span className="hidden max-w-28 truncate text-sm font-semibold xl:block">{user.name}</span>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </button>
              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
                    className="card absolute right-0 top-14 w-60 p-2" role="menu"
                  >
                    <div className="border-b border-appborder px-3 py-2.5 dark:border-slate-800">
                      <p className="truncate text-sm font-bold">{user.name}</p>
                      <p className="truncate text-xs text-slate-500">{user.email}</p>
                      <span className="chip mt-2 bg-blue-50 text-primary ring-blue-200 dark:bg-blue-500/10 dark:ring-blue-500/30">
                        {user.role === 'admin' ? 'Administrator' : 'Pengguna'}
                      </span>
                    </div>
                    {[
                      { to: '/profil', icon: User, label: 'Profil Saya' },
                      { to: '/riwayat', icon: History, label: 'Riwayat Pemeriksaan' },
                      { to: '/bookmark', icon: Bookmark, label: 'Bookmark' },
                      { to: '/kuis', icon: Trophy, label: 'Kuis Literasi' },
                      ...(isAdmin ? [{ to: '/admin', icon: LayoutDashboard, label: 'Dashboard Admin' }] : []),
                    ].map((item) => (
                      <Link
                        key={item.to} to={item.to} onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <item.icon className="h-4 w-4 text-slate-400" /> {item.label}
                      </Link>
                    ))}
                    <button
                      type="button" onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50 dark:hover:bg-rose-500/10"
                    >
                      <LogOut className="h-4 w-4" /> Keluar
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="btn-ghost">Masuk</Link>
              <Link to="/register" className="btn-primary !px-4 !py-2.5">Daftar</Link>
            </div>
          )}

          <button
            type="button"
            className="rounded-xl p-2.5 text-slate-600 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden"
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-appborder/70 dark:border-slate-800 lg:hidden"
            aria-label="Navigasi seluler"
          >
            <div className="space-y-1 px-4 py-4">
              {LINKS.map((link) => (
                <NavLink key={link.to} to={link.to} end={link.end} className={(s) => cx(linkClass(s), 'block')} onClick={() => setMobileOpen(false)}>
                  {link.label}
                </NavLink>
              ))}
              {isAdmin && (
                <NavLink to="/admin" className={(s) => cx(linkClass(s), 'block')} onClick={() => setMobileOpen(false)}>
                  Dashboard Admin
                </NavLink>
              )}
              {user ? (
                <>
                  <NavLink to="/profil" className={(s) => cx(linkClass(s), 'block')} onClick={() => setMobileOpen(false)}>Profil ({user.name})</NavLink>
                  <NavLink to="/bookmark" className={(s) => cx(linkClass(s), 'block')} onClick={() => setMobileOpen(false)}>Bookmark</NavLink>
                  <button type="button" onClick={handleLogout} className="block w-full rounded-xl px-3.5 py-2 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50">
                    Keluar
                  </button>
                </>
              ) : (
                <div className="flex gap-2 pt-2">
                  <Link to="/login" className="btn-secondary flex-1" onClick={() => setMobileOpen(false)}>Masuk</Link>
                  <Link to="/register" className="btn-primary flex-1" onClick={() => setMobileOpen(false)}>Daftar</Link>
                </div>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
