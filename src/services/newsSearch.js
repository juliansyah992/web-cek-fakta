// NewsSearchService — pencarian berita/referensi eksternal.
//
// Saat ini berjalan sebagai MOCK: mengembalikan referensi tepercaya
// dari database lokal yang relevan dengan kata kunci. Untuk produksi,
// isi VITE_NEWS_API_URL dan ganti implementasi search() dengan
// panggilan API pencarian berita / periksa fakta sungguhan.
import { MockDatabaseService } from './db.js';

export const NewsSearchService = {
  mode: import.meta.env.VITE_NEWS_API_URL ? 'external-api' : 'mock',
  async search(keywords = []) {
    const references = MockDatabaseService.list('references');
    const terms = keywords.map((k) => k.toLowerCase());
    const scored = references
      .map((ref) => {
        const haystack = `${ref.name} ${ref.title} ${ref.summary} ${ref.category}`.toLowerCase();
        const hits = terms.filter((t) => haystack.includes(t)).length;
        return { ref, hits };
      })
      .filter((entry) => entry.hits > 0)
      .sort((a, b) => b.hits - a.hits);
    return scored.map((entry) => entry.ref);
  },
};
