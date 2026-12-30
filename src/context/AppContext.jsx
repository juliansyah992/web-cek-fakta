import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { AuthService } from '../services/auth.js';
import { NotificationService } from '../services/domain.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => AuthService.currentUser());
  const [theme, setTheme] = useState(() => localStorage.getItem('cekfakta_theme') || 'light');
  const [toasts, setToasts] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('cekfakta_theme', theme);
  }, [theme]);

  const refreshNotifications = useCallback(() => {
    setNotifications(user ? NotificationService.listForUser(user.id) : []);
  }, [user]);

  useEffect(() => { refreshNotifications(); }, [refreshNotifications]);

  const toast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4200);
  }, []);

  const value = useMemo(() => ({
    user,
    isAdmin: user?.role === 'admin',
    theme,
    toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    toast,
    notifications,
    unreadCount: notifications.filter((n) => !n.read).length,
    refreshNotifications,
    markNotificationsRead: () => {
      if (!user) return;
      NotificationService.markAllRead(user.id);
      refreshNotifications();
    },
    login: (payload) => {
      const loggedIn = AuthService.login(payload);
      setUser(loggedIn);
      return loggedIn;
    },
    register: (payload) => {
      const registered = AuthService.register(payload);
      setUser(registered);
      return registered;
    },
    logout: () => {
      AuthService.logout(user?.id);
      setUser(null);
      setNotifications([]);
    },
    setUser,
  }), [user, theme, toast, notifications, refreshNotifications]);

  const toastIcon = (type) => {
    if (type === 'error') return <XCircle className="h-5 w-5 shrink-0 text-rose-500" />;
    if (type === 'info') return <Info className="h-5 w-5 shrink-0 text-secondary" />;
    return <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />;
  };

  return (
    <AppContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-[calc(100%-2.5rem)] max-w-sm flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              className="pointer-events-auto flex items-start gap-3 rounded-2xl bg-navy px-4 py-3 text-sm font-medium text-white shadow-lift dark:bg-slate-800"
              role="status"
            >
              {toastIcon(t.type)}
              <span className="flex-1">{t.message}</span>
              <button
                type="button"
                aria-label="Tutup notifikasi"
                onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
                className="text-slate-400 transition hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp harus dipakai di dalam AppProvider');
  return ctx;
}
