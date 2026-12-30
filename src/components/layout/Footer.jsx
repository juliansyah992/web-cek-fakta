import { Link } from 'react-router-dom';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import { Logo } from './Navbar.jsx';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-appborder bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            Platform pemeriksaan fakta, identifikasi hoaks, dan edukasi literasi digital
            untuk pelajar, mahasiswa, dan masyarakat umum.
          </p>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30">
            <ShieldCheck className="h-3.5 w-3.5" /> Mode demonstrasi — hasil analisis adalah simulasi
          </p>
        </div>
        <nav aria-label="Fitur">
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-400">Fitur</h3>
          <ul className="space-y-2 text-sm">
            {[['/cek-fakta', 'Cek Fakta'], ['/edukasi', 'Edukasi Literasi Digital'], ['/kuis', 'Kuis Literasi'], ['/riwayat', 'Riwayat Pemeriksaan'], ['/bookmark', 'Bookmark']].map(([to, label]) => (
              <li key={to}><Link to={to} className="text-slate-600 transition hover:text-primary dark:text-slate-300">{label}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Tentang">
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-400">CekFakta</h3>
          <ul className="space-y-2 text-sm">
            {[['/tentang', 'Tentang Kami'], ['/privasi', 'Kebijakan Privasi'], ['/syarat', 'Syarat Penggunaan'], ['/login', 'Masuk'], ['/register', 'Daftar']].map(([to, label]) => (
              <li key={to}><Link to={to} className="text-slate-600 transition hover:text-primary dark:text-slate-300">{label}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-400">Sumber Tepercaya</h3>
          <ul className="space-y-2 text-sm">
            {[
              ['https://turnbackhoax.id/', 'TurnBackHoax.id'],
              ['https://cekfakta.com/', 'CekFakta.com'],
              ['https://www.komdigi.go.id/', 'Kemkomdigi'],
              ['https://www.who.int/', 'WHO'],
              ['https://www.bmkg.go.id/', 'BMKG'],
            ].map(([href, label]) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-slate-600 transition hover:text-primary dark:text-slate-300">
                  {label} <ExternalLink className="h-3 w-3 text-slate-400" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-appborder py-5 text-center text-xs text-slate-400 dark:border-slate-800">
        © {new Date().getFullYear()} CekFakta — Periksa Sebelum Percaya. Hasil analisis otomatis bukan kebenaran mutlak; selalu bandingkan dengan sumber tepercaya.
      </div>
    </footer>
  );
}
