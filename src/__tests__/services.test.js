import { beforeEach, describe, expect, it } from 'vitest';
import { MockDatabaseService } from '../services/db.js';
import { AuthService } from '../services/auth.js';
import { FactCheckingService } from '../services/factChecking.js';
import { AIAnalysisService } from '../services/aiAnalysis.js';
import {
  ArticleService, BookmarkService, CheckService, FeedbackService,
} from '../services/domain.js';
import { ReferenceManagementService } from '../services/referenceManagement.js';

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  MockDatabaseService.reset();
});

describe('Autentikasi simulasi', () => {
  it('login demo user berhasil', () => {
    const user = AuthService.login({ email: 'user@cekfakta.demo', password: 'User123!' });
    expect(user.role).toBe('user');
    expect(AuthService.currentUser()?.email).toBe('user@cekfakta.demo');
  });

  it('login demo admin berhasil dengan role admin', () => {
    const admin = AuthService.login({ email: 'admin@cekfakta.demo', password: 'Admin123!' });
    expect(admin.role).toBe('admin');
  });

  it('login dengan kata sandi salah ditolak', () => {
    expect(() => AuthService.login({ email: 'user@cekfakta.demo', password: 'Salah123' }))
      .toThrow(/salah/i);
  });

  it('register pengguna baru lalu tidak bisa register email yang sama', () => {
    const user = AuthService.register({ name: 'Siti Pelajar', email: 'siti@mail.com', password: 'Belajar123' });
    expect(user.email).toBe('siti@mail.com');
    expect(() => AuthService.register({ name: 'Siti Lagi', email: 'siti@mail.com', password: 'Belajar123' }))
      .toThrow(/sudah terdaftar/i);
  });

  it('validasi register menolak email dan kata sandi tidak valid', () => {
    expect(() => AuthService.register({ name: 'Ab', email: 'bukan-email', password: 'x' })).toThrow();
  });
});

describe('Mesin pemeriksaan fakta (simulasi transparan)', () => {
  it('validasi menolak klaim kosong dan terlalu pendek', () => {
    expect(FactCheckingService.validate('').valid).toBe(false);
    expect(FactCheckingService.validate('halo').valid).toBe(false);
    expect(FactCheckingService.validate('Air mendidih pada suhu 100 derajat Celsius.').valid).toBe(true);
  });

  it('klaim valid yang terdokumentasi berstatus Terverifikasi', () => {
    const result = FactCheckingService.analyze(
      'Air mendidih pada suhu 100 derajat Celsius di permukaan laut.', 'Website',
    );
    expect(result.status).toBe('TERVERIFIKASI');
    expect(result.confidence).toBeGreaterThan(80);
    expect(result.supporting.length).toBeGreaterThan(0);
    expect(result.isSimulation).toBe(true);
  });

  it('klaim hoaks yang terdokumentasi berstatus Tidak Akurat', () => {
    const result = FactCheckingService.analyze(
      'Minum air lemon setiap pagi dapat menyembuhkan kanker dalam 7 hari tanpa obat. Sebarkan sebelum dihapus!',
      'WhatsApp',
    );
    expect(result.status).toBe('TIDAK_AKURAT');
    expect(result.refuting.length).toBeGreaterThan(0);
    expect(result.redFlags.length).toBeGreaterThan(0);
  });

  it('klaim tak dikenal berstatus Belum Terverifikasi (tanpa vonis dari kata tertentu)', () => {
    const result = FactCheckingService.analyze(
      'Katanya tahun depan harga semua kebutuhan pokok akan turun drastis di seluruh Indonesia.',
      'TikTok',
    );
    expect(result.status).toBe('BELUM_TERVERIFIKASI');
    expect(result.supporting).toHaveLength(0);
    expect(result.refuting).toHaveLength(0);
    expect(result.references[0].relation).toBe('Sumber pemeriksaan lanjutan');
  });

  it('ekstraksi kata kunci dan deteksi jenis klaim bekerja', () => {
    const keywords = AIAnalysisService.extractKeywords('Pemerintah mengumumkan kebijakan baru tentang pendidikan digital');
    expect(keywords).toContain('pemerintah');
    expect(AIAnalysisService.detectClaimType('Menurut saya kebijakan ini yang terbaik')).toBe('Opini');
  });
});

describe('Riwayat, bookmark, artikel, feedback, CRUD admin', () => {
  it('riwayat hanya milik pengguna terkait', () => {
    CheckService.create({ claim: 'Air mendidih pada suhu 100 derajat Celsius di permukaan laut.', source: 'Website', userId: 'user_demo' });
    CheckService.create({ claim: 'Bumi berbentuk datar seperti piring raksasa.', source: 'Facebook', userId: 'pengguna_lain' });
    expect(CheckService.listForUser('user_demo')).toHaveLength(1);
    expect(CheckService.listForUser('pengguna_lain')).toHaveLength(1);
  });

  it('bookmark dapat ditambah dan dihapus (toggle)', () => {
    expect(BookmarkService.toggle('user_demo', 'article', 'art_1')).toBe(true);
    expect(BookmarkService.isBookmarked('user_demo', 'article', 'art_1')).toBe(true);
    expect(BookmarkService.toggle('user_demo', 'article', 'art_1')).toBe(false);
  });

  it('artikel seed tersedia dan CRUD artikel bekerja', () => {
    expect(ArticleService.list().length).toBeGreaterThanOrEqual(10);
    const created = ArticleService.create({
      title: 'Artikel Uji Coba Admin', category: 'Literasi Media', author: 'Admin',
      description: 'Deskripsi artikel uji coba yang cukup panjang.',
      body: 'Paragraf pertama artikel uji coba.\n\nParagraf kedua artikel uji coba.',
      readingMinutes: 3,
    }, 'user_admin');
    expect(ArticleService.get(created.id)?.title).toBe('Artikel Uji Coba Admin');
    ArticleService.update(created.id, { ...created, title: 'Artikel Uji Coba Diperbarui', body: created.body }, 'user_admin');
    expect(ArticleService.get(created.id)?.title).toBe('Artikel Uji Coba Diperbarui');
    expect(ArticleService.remove(created.id, 'user_admin')).toBe(true);
    expect(ArticleService.get(created.id)).toBeNull();
  });

  it('CRUD referensi bekerja', () => {
    const created = ReferenceManagementService.create({
      name: 'Lembaga Uji', title: 'Halaman resmi lembaga uji', url: 'https://example.org/',
      summary: 'Ringkasan referensi uji.', category: 'Umum', credibility: 75,
    }, 'user_admin');
    expect(ReferenceManagementService.get(created.id)?.credibility).toBe(75);
    expect(ReferenceManagementService.remove(created.id, 'user_admin')).toBe(true);
  });

  it('feedback tersimpan dengan rating terbatasi 1-5', () => {
    const entry = FeedbackService.create({ checkId: 'x', userId: 'user_demo', rating: 9, message: 'Sangat membantu!' });
    expect(entry.rating).toBe(5);
    expect(FeedbackService.list()).toHaveLength(1);
  });
});
