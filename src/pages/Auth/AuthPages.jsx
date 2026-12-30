import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Info, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { Seo } from '../../components/common/ui.jsx';
import { isValidEmail } from '../../utils/helpers.js';

function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="relative overflow-hidden px-4 py-12 sm:px-6">
      <div className="hero-grid absolute inset-0" aria-hidden="true" />
      <motion.div
        initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="card relative mx-auto w-full max-w-md p-7 sm:p-9"
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-br from-primary to-emerald-500 text-white shadow-lift">
          <ShieldCheck className="h-7 w-7" />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight">{title}</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{subtitle}</p>
        {children}
        <div className="mt-6 border-t border-appborder pt-5 text-center text-sm text-slate-500 dark:border-slate-800">
          {footer}
        </div>
      </motion.div>
    </div>
  );
}

function SocialButtons() {
  const { toast } = useApp();
  const providers = [
    { name: 'Google', letter: 'G', color: 'text-rose-500' },
    { name: 'Facebook', letter: 'f', color: 'text-blue-600' },
    { name: 'Apple', letter: '', color: 'text-navy dark:text-white' },
  ];
  return (
    <div className="mt-6">
      <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
        <span className="h-px flex-1 bg-appborder dark:bg-slate-800" /> atau <span className="h-px flex-1 bg-appborder dark:bg-slate-800" />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {providers.map((provider) => (
          <button
            key={provider.name}
            type="button"
            onClick={() => toast(`Masuk dengan ${provider.name} masih berupa tampilan simulasi. Gunakan email atau akun demo.`, 'info')}
            className="btn-secondary !px-2 !py-2.5 text-xs sm:text-sm"
            aria-label={`Sign in with ${provider.name} (simulasi)`}
          >
            <span className={`text-base font-extrabold ${provider.color}`}>{provider.letter}</span>
            {provider.name}
          </button>
        ))}
      </div>
      <p className="mt-2.5 flex gap-1.5 text-xs leading-relaxed text-slate-400">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Tombol sosial adalah tampilan simulasi; autentikasi asli diaktifkan lewat Firebase Authentication.
      </p>
    </div>
  );
}

function PasswordField({ id, label, value, onChange, autoComplete }) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <div className="relative">
        <Lock className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          placeholder="••••••••"
          className="input !pl-11 !pr-11"
          required
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 transition hover:text-navy dark:hover:text-white"
        >
          {visible ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
        </button>
      </div>
    </div>
  );
}

export function Login() {
  const { user, login, toast } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/profil'} replace />;

  const doLogin = (credentials) => {
    setSubmitting(true);
    setError('');
    try {
      const loggedIn = login(credentials);
      toast(`Selamat datang kembali, ${loggedIn.name}!`);
      const target = location.state?.from
        || (loggedIn.role === 'admin' ? '/admin' : '/cek-fakta');
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    if (!isValidEmail(email)) { setError('Format email tidak valid.'); return; }
    if (!password) { setError('Kata sandi wajib diisi.'); return; }
    doLogin({ email, password, remember });
  };

  return (
    <>
      <Seo title="Masuk" description="Masuk ke CekFakta untuk menyimpan riwayat pemeriksaan dan bookmark." />
      <AuthShell
        title="Selamat Datang Kembali"
        subtitle="Masuk untuk melihat riwayat pemeriksaan, bookmark, dan skor kuis Anda."
        footer={<>Belum punya akun? <Link to="/register" className="font-bold text-primary hover:underline">Daftar gratis</Link></>}
      >
        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="label">Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
              <input
                id="email" type="email" value={email} autoComplete="email" required
                onChange={(e) => { setEmail(e.target.value); setError(''); }}
                placeholder="nama@email.com" className="input !pl-11"
              />
            </div>
          </div>
          <PasswordField
            id="password" label="Kata Sandi" value={password} autoComplete="current-password"
            onChange={(e) => { setPassword(e.target.value); setError(''); }}
          />
          <div className="flex items-center justify-between text-sm">
            <label className="flex cursor-pointer items-center gap-2 font-medium text-slate-600 dark:text-slate-300">
              <input
                type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 rounded accent-[#1D4ED8]"
              />
              Ingat saya
            </label>
            <button
              type="button"
              className="font-semibold text-primary hover:underline"
              onClick={() => toast('Reset kata sandi tersedia setelah Firebase Authentication diaktifkan. Untuk demo, gunakan akun demo di bawah.', 'info')}
            >
              Lupa kata sandi?
            </button>
          </div>
          {error && (
            <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/30" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn-primary w-full !py-3.5" disabled={submitting}>
            {submitting ? 'Memproses…' : 'Masuk'}
          </button>
        </form>

        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <button
            type="button" className="btn-secondary !py-2.5 text-xs sm:text-sm"
            onClick={() => doLogin({ email: 'user@cekfakta.demo', password: 'User123!', remember: true })}
          >
            Gunakan Akun Demo User
          </button>
          <button
            type="button" className="btn-secondary !py-2.5 text-xs sm:text-sm"
            onClick={() => doLogin({ email: 'admin@cekfakta.demo', password: 'Admin123!', remember: true })}
          >
            Gunakan Akun Demo Admin
          </button>
        </div>
        <p className="mt-2.5 text-center text-xs text-slate-400">
          Demo user: user@cekfakta.demo / User123! · Demo admin: admin@cekfakta.demo / Admin123!
        </p>
        <SocialButtons />
      </AuthShell>
    </>
  );
}

export function Register() {
  const { user, register, toast } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState('');

  if (user) return <Navigate to="/profil" replace />;

  const submit = (e) => {
    e.preventDefault();
    if (name.trim().length < 3) { setError('Nama lengkap minimal 3 karakter.'); return; }
    if (!isValidEmail(email)) { setError('Format email tidak valid.'); return; }
    if (password.length < 8) { setError('Kata sandi minimal 8 karakter.'); return; }
    if (!/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Kata sandi harus mengandung huruf kapital dan angka.');
      return;
    }
    if (password !== confirm) { setError('Konfirmasi kata sandi tidak sama.'); return; }
    if (!agree) { setError('Anda harus menyetujui kebijakan privasi dan syarat penggunaan.'); return; }
    try {
      const registered = register({ name, email, password });
      toast(`Akun berhasil dibuat. Selamat datang, ${registered.name}!`);
      navigate('/cek-fakta', { replace: true });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <Seo title="Daftar" description="Buat akun CekFakta untuk menyimpan riwayat pemeriksaan fakta dan bookmark artikel." />
      <AuthShell
        title="Buat Akun CekFakta"
        subtitle="Simpan riwayat pemeriksaan, bookmark artikel, dan pantau skor kuis literasi Anda."
        footer={<>Sudah punya akun? <Link to="/login" className="font-bold text-primary hover:underline">Masuk</Link></>}
      >
        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="name" className="label">Nama Lengkap</label>
            <div className="relative">
              <User className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
              <input
                id="name" type="text" value={name} autoComplete="name" required
                onChange={(e) => { setName(e.target.value); setError(''); }}
                placeholder="Nama lengkap Anda" className="input !pl-11"
              />
            </div>
          </div>
          <div>
            <label htmlFor="reg-email" className="label">Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
              <input
                id="reg-email" type="email" value={email} autoComplete="email" required
                onChange={(e) => { setEmail(e.target.value); setError(''); }}
                placeholder="nama@email.com" className="input !pl-11"
              />
            </div>
          </div>
          <PasswordField
            id="reg-password" label="Kata Sandi" value={password} autoComplete="new-password"
            onChange={(e) => { setPassword(e.target.value); setError(''); }}
          />
          <p className="-mt-2 text-xs text-slate-400">Minimal 8 karakter, mengandung huruf kapital dan angka.</p>
          <PasswordField
            id="reg-confirm" label="Konfirmasi Kata Sandi" value={confirm} autoComplete="new-password"
            onChange={(e) => { setConfirm(e.target.value); setError(''); }}
          />
          <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <input
              type="checkbox" checked={agree} onChange={(e) => { setAgree(e.target.checked); setError(''); }}
              className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#1D4ED8]"
            />
            <span>
              Saya menyetujui <Link to="/privasi" className="font-semibold text-primary hover:underline">Kebijakan Privasi</Link> dan{' '}
              <Link to="/syarat" className="font-semibold text-primary hover:underline">Syarat Penggunaan</Link> CekFakta,
              serta memahami bahwa mode saat ini adalah simulasi demonstrasi.
            </span>
          </label>
          {error && (
            <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/30" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn-primary w-full !py-3.5">Daftar Sekarang</button>
        </form>
        <SocialButtons />
      </AuthShell>
    </>
  );
}
