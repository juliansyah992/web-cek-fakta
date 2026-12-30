import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import App from '../App.jsx';
import { AppProvider } from '../context/AppContext.jsx';
import { MockDatabaseService } from '../services/db.js';
import { AuthService } from '../services/auth.js';

function renderApp(route = '/') {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[route]}>
        <AppProvider>
          <App />
        </AppProvider>
      </MemoryRouter>
    </HelmetProvider>,
  );
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  MockDatabaseService.reset();
});

describe('Antarmuka CekFakta', () => {
  it('beranda menampilkan headline dan kolom pemeriksaan cepat', async () => {
    renderApp('/');
    expect(await screen.findByText(/Jangan Mudah Percaya/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Tempel klaim yang ingin diperiksa/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Periksa Sekarang/i).length).toBeGreaterThan(0);
  });

  it('halaman cek fakta menampilkan contoh klaim dan pilihan sumber', async () => {
    renderApp('/cek-fakta');
    expect(await screen.findByText(/Contoh informasi hoaks/i)).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'WhatsApp' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'TikTok' })).toBeInTheDocument();
  });

  it('validasi form cek fakta menolak klaim kosong', async () => {
    const user = userEvent.setup();
    renderApp('/cek-fakta');
    await user.click(await screen.findByRole('button', { name: /Periksa Sekarang/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/tidak boleh kosong/i);
  });

  it('halaman login menyediakan tombol akun demo', async () => {
    renderApp('/login');
    expect(await screen.findByRole('button', { name: /Gunakan Akun Demo User/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Gunakan Akun Demo Admin/i })).toBeInTheDocument();
  });

  it('protected route mengalihkan tamu dari riwayat ke login', async () => {
    renderApp('/riwayat');
    expect(await screen.findByText(/Selamat Datang Kembali/i)).toBeInTheDocument();
  });

  it('pengguna biasa tidak dapat membuka dashboard admin', async () => {
    AuthService.login({ email: 'user@cekfakta.demo', password: 'User123!' });
    renderApp('/admin');
    expect(await screen.findByText(/Jangan Mudah Percaya/i)).toBeInTheDocument();
  });

  it('admin dapat membuka dashboard admin', async () => {
    AuthService.login({ email: 'admin@cekfakta.demo', password: 'Admin123!' });
    renderApp('/admin');
    expect(await screen.findByRole('heading', { name: /Dashboard Admin/i })).toBeInTheDocument();
    expect(screen.getByText(/Total pengguna/i)).toBeInTheDocument();
  });

  it('halaman edukasi menampilkan artikel dan filter kategori', async () => {
    renderApp('/edukasi');
    expect(await screen.findByText(/Artikel Pilihan/i)).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Tips Mengenali Hoaks' })).toBeInTheDocument();
  });

  it('halaman tidak dikenal menampilkan 404', async () => {
    renderApp('/halaman-ngawur');
    expect(await screen.findByText('404')).toBeInTheDocument();
  });
});
