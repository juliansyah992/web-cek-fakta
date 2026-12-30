// ReferenceManagementService — CRUD referensi (dipakai admin & mesin analisis).
import { MockDatabaseService, logActivity } from './db.js';
import { sanitizeText } from '../utils/helpers.js';

export const ReferenceManagementService = {
  list() {
    return MockDatabaseService.list('references');
  },
  get(id) {
    return MockDatabaseService.get('references', id);
  },
  create(data, actorId) {
    const record = MockDatabaseService.insert('references', {
      name: sanitizeText(data.name),
      title: sanitizeText(data.title),
      url: String(data.url || '').trim(),
      publishedAt: data.publishedAt || null,
      summary: sanitizeText(data.summary),
      credibility: Math.max(0, Math.min(100, Number(data.credibility) || 70)),
      category: sanitizeText(data.category || 'Umum'),
    });
    logActivity(actorId, `Menambah referensi: ${record.name}`);
    return record;
  },
  update(id, data, actorId) {
    const record = MockDatabaseService.update('references', id, {
      ...data,
      name: sanitizeText(data.name),
      title: sanitizeText(data.title),
      summary: sanitizeText(data.summary),
      credibility: Math.max(0, Math.min(100, Number(data.credibility) || 70)),
    });
    logActivity(actorId, `Mengubah referensi: ${record?.name || id}`);
    return record;
  },
  remove(id, actorId) {
    const existing = this.get(id);
    const ok = MockDatabaseService.remove('references', id);
    if (ok) logActivity(actorId, `Menghapus referensi: ${existing?.name || id}`);
    return ok;
  },
};
