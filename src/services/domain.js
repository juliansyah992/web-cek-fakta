// Layanan domain: pemeriksaan, artikel, feedback, bookmark, kuis, statistik.
// Semua memakai MockDatabaseService; antarmukanya siap dipetakan ke
// koleksi Firestore dengan nama yang sama (docs/DATABASE.md).
import { MockDatabaseService, logActivity, notify } from './db.js';
import { FactCheckingService } from './factChecking.js';
import { sanitizeText, truncate } from '../utils/helpers.js';

export const CheckService = {
  create({ claim, source, userId }) {
    const result = FactCheckingService.analyze(claim, source);
    const record = MockDatabaseService.insert('checks', {
      ...result,
      userId: userId || 'guest',
      createdAt: new Date().toISOString(),
    });
    logActivity(record.userId, `Memeriksa klaim: “${truncate(claim, 60)}”`);
    notify(record.userId, 'Pemeriksaan selesai', `Klaim Anda berstatus ${record.status.replaceAll('_', ' ')}.`);
    return record;
  },
  get(id) {
    return MockDatabaseService.get('checks', id);
  },
  listForUser(userId) {
    return MockDatabaseService.list('checks')
      .filter((c) => c.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  listAll() {
    return MockDatabaseService.list('checks')
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  remove(id, userId) {
    const check = this.get(id);
    if (!check) return false;
    if (check.userId !== userId && userId !== 'admin') return false;
    MockDatabaseService.removeWhere('bookmarks', (b) => b.type === 'check' && b.refId === id);
    const ok = MockDatabaseService.remove('checks', id);
    if (ok) logActivity(userId, 'Menghapus satu riwayat pemeriksaan');
    return ok;
  },
  removeAllForUser(userId) {
    const ids = this.listForUser(userId).map((c) => c.id);
    MockDatabaseService.removeWhere('bookmarks', (b) => b.type === 'check' && ids.includes(b.refId));
    const count = MockDatabaseService.removeWhere('checks', (c) => c.userId === userId);
    logActivity(userId, `Menghapus semua riwayat pemeriksaan (${count} data)`);
    return count;
  },
};

export const ArticleService = {
  list() {
    return MockDatabaseService.list('articles')
      .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  },
  get(id) {
    return MockDatabaseService.get('articles', id);
  },
  create(data, actorId) {
    const record = MockDatabaseService.insert('articles', {
      title: sanitizeText(data.title),
      category: sanitizeText(data.category),
      author: sanitizeText(data.author || 'Tim Literasi CekFakta'),
      description: sanitizeText(data.description),
      body: String(data.body || '').split(/\n{2,}/).map((p) => sanitizeText(p)).filter(Boolean),
      publishedAt: data.publishedAt || new Date().toISOString().slice(0, 10),
      readingMinutes: Math.max(1, Number(data.readingMinutes) || 4),
      gradient: data.gradient || 'from-blue-600 to-cyan-500',
      icon: data.icon || 'BookOpen',
      featured: Boolean(data.featured),
    });
    logActivity(actorId, `Menambah artikel: ${record.title}`);
    return record;
  },
  update(id, data, actorId) {
    const record = MockDatabaseService.update('articles', id, {
      ...data,
      title: sanitizeText(data.title),
      description: sanitizeText(data.description),
      body: Array.isArray(data.body)
        ? data.body
        : String(data.body || '').split(/\n{2,}/).map((p) => sanitizeText(p)).filter(Boolean),
      readingMinutes: Math.max(1, Number(data.readingMinutes) || 4),
    });
    logActivity(actorId, `Mengubah artikel: ${record?.title || id}`);
    return record;
  },
  remove(id, actorId) {
    const existing = this.get(id);
    MockDatabaseService.removeWhere('bookmarks', (b) => b.type === 'article' && b.refId === id);
    const ok = MockDatabaseService.remove('articles', id);
    if (ok) logActivity(actorId, `Menghapus artikel: ${existing?.title || id}`);
    return ok;
  },
};

export const FeedbackService = {
  create({ checkId, userId, rating, message }) {
    const record = MockDatabaseService.insert('feedback', {
      checkId: checkId || null,
      userId: userId || 'guest',
      rating: Math.max(1, Math.min(5, Number(rating) || 5)),
      message: sanitizeText(message),
      createdAt: new Date().toISOString(),
    });
    logActivity(record.userId, 'Mengirim feedback hasil pemeriksaan');
    notify(record.userId, 'Feedback terkirim', 'Terima kasih, masukan Anda membantu meningkatkan CekFakta.');
    return record;
  },
  list() {
    return MockDatabaseService.list('feedback')
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  remove(id, actorId) {
    const ok = MockDatabaseService.remove('feedback', id);
    if (ok) logActivity(actorId, 'Menghapus feedback');
    return ok;
  },
};

export const BookmarkService = {
  listForUser(userId) {
    return MockDatabaseService.list('bookmarks')
      .filter((b) => b.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  isBookmarked(userId, type, refId) {
    if (!userId) return false;
    return MockDatabaseService.list('bookmarks')
      .some((b) => b.userId === userId && b.type === type && b.refId === refId);
  },
  toggle(userId, type, refId) {
    const existing = MockDatabaseService.list('bookmarks')
      .find((b) => b.userId === userId && b.type === type && b.refId === refId);
    if (existing) {
      MockDatabaseService.remove('bookmarks', existing.id);
      logActivity(userId, `Menghapus bookmark ${type}`);
      return false;
    }
    MockDatabaseService.insert('bookmarks', {
      userId, type, refId, createdAt: new Date().toISOString(),
    });
    logActivity(userId, `Menambah bookmark ${type}`);
    return true;
  },
};

export const QuizService = {
  saveScore(userId, score, total) {
    const record = MockDatabaseService.insert('quiz_scores', {
      userId: userId || 'guest', score, total, createdAt: new Date().toISOString(),
    });
    logActivity(record.userId, `Menyelesaikan kuis literasi digital (skor ${score}/${total})`);
    return record;
  },
  listForUser(userId) {
    return MockDatabaseService.list('quiz_scores')
      .filter((q) => q.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
};

export const NotificationService = {
  listForUser(userId) {
    return MockDatabaseService.list('notifications')
      .filter((n) => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  markAllRead(userId) {
    this.listForUser(userId)
      .filter((n) => !n.read)
      .forEach((n) => MockDatabaseService.update('notifications', n.id, { read: true }));
  },
};

export const StatsService = {
  overview() {
    const checks = MockDatabaseService.list('checks');
    return {
      totalChecks: checks.length,
      verified: checks.filter((c) => c.status === 'TERVERIFIKASI').length,
      inaccurate: checks.filter((c) => c.status === 'TIDAK_AKURAT').length,
      unverified: checks.filter((c) => c.status === 'BELUM_TERVERIFIKASI').length,
      totalArticles: MockDatabaseService.list('articles').length,
      totalUsers: MockDatabaseService.list('users').length,
      totalFeedback: MockDatabaseService.list('feedback').length,
      totalReferences: MockDatabaseService.list('references').length,
    };
  },
  activityByDay(days = 7) {
    const checks = MockDatabaseService.list('checks');
    return Array.from({ length: days }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (days - 1 - i));
      const key = date.toISOString().slice(0, 10);
      return {
        label: date.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' }),
        pemeriksaan: checks.filter((c) => (c.createdAt || '').slice(0, 10) === key).length,
      };
    });
  },
  checksBySource() {
    const checks = MockDatabaseService.list('checks');
    const counts = {};
    checks.forEach((c) => { counts[c.source || 'Lainnya'] = (counts[c.source || 'Lainnya'] || 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  },
};
