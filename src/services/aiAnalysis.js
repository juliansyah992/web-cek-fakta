// ============================================================
// AIAnalysisService — analisis linguistik klaim.
//
// PENTING: implementasi saat ini adalah SIMULASI berbasis aturan
// transparan (bukan AI sungguhan). Antarmukanya dirancang agar
// dapat diganti panggilan API AI (VITE_AI_API_URL) tanpa mengubah
// halaman. UI selalu memberi label bahwa hasil adalah simulasi.
// ============================================================

const STOPWORDS = new Set((
  'yang dan di ke dari ini itu dengan untuk pada adalah akan tidak ada juga atau ' +
  'saya anda dia mereka kami kita telah sudah dapat bisa karena jika maka namun ' +
  'sebagai dalam oleh saat setelah sebelum tentang antara lebih sangat hanya ' +
  'katanya kabarnya konon menurut sebuah seorang para bagi hingga sampai telah ' +
  'nya lah kah pun juga saja lagi masih harus ingin mau perlu jadi agar supaya ' +
  'the a an of to in is are was were and or'
).split(/\s+/));

const OPINION_MARKERS = ['menurut saya', 'saya rasa', 'terbaik', 'terburuk', 'paling bagus', 'seharusnya', 'saya yakin', 'pendapat saya'];
const PREDICTION_MARKERS = ['tahun depan', 'akan terjadi', 'diprediksi', 'ramalan', 'nanti akan', 'bakal'];
const SATIRE_MARKERS = ['satire', 'parodi', 'bercanda', 'humor', 'meme'];
const URGENCY_MARKERS = ['sebarkan', 'sebelum dihapus', 'jangan berhenti di kamu', 'viralkan', 'teruskan ke', 'segera bagikan'];
const ABSOLUTE_MARKERS = ['100%', 'pasti sembuh', 'dijamin', 'tanpa efek samping', 'sembuh total', 'selalu berhasil'];
const SOURCELESS_MARKERS = ['kata orang dalam', 'sumber terpercaya yang tidak mau disebut', 'info dari grup sebelah', 'katanya'];

const KNOWN_LOCATIONS = [
  'Jakarta', 'Surabaya', 'Bandung', 'Medan', 'Semarang', 'Makassar', 'Palembang',
  'Yogyakarta', 'Denpasar', 'Balikpapan', 'Manado', 'Pontianak', 'Banjarmasin',
  'Aceh', 'Papua', 'Kalimantan', 'Sulawesi', 'Sumatera', 'Jawa', 'Bali', 'Indonesia',
];

export const AIAnalysisService = {
  mode: import.meta.env.VITE_AI_API_URL ? 'external-api' : 'mock-rules',

  cleanText(text = '') {
    return String(text)
      .replace(/https?:\/\/\S+/g, ' ')
      .replace(/[^\p{L}\p{N}\s.,!?%/-]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  },

  extractKeywords(text = '', limit = 8) {
    const freq = new Map();
    this.cleanText(text)
      .toLowerCase()
      .split(/[^a-z0-9à-ÿ-]+/i)
      .filter((w) => w.length >= 3 && !STOPWORDS.has(w) && !/^\d+$/.test(w))
      .forEach((w) => freq.set(w, (freq.get(w) || 0) + 1));
    return [...freq.entries()]
      .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
      .slice(0, limit)
      .map(([word]) => word);
  },

  detectClaimType(text = '') {
    const lower = text.toLowerCase();
    if (SATIRE_MARKERS.some((m) => lower.includes(m))) return 'Satire / humor';
    if (OPINION_MARKERS.some((m) => lower.includes(m))) return 'Opini';
    if (PREDICTION_MARKERS.some((m) => lower.includes(m))) return 'Prediksi';
    return 'Klaim faktual (dapat diuji)';
  },

  extractEntities(text = '') {
    const words = this.cleanText(text).split(/\s+/);
    const entities = [];
    words.forEach((word, i) => {
      const clean = word.replace(/[.,!?]/g, '');
      if (i > 0 && /^[A-Z][a-z]{2,}$/.test(clean) && !KNOWN_LOCATIONS.includes(clean)) {
        entities.push(clean);
      }
    });
    return [...new Set(entities)].slice(0, 6);
  },

  extractDates(text = '') {
    const pattern = /\b(\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4}|\d{1,2}\s+(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)\s+\d{4}|(19|20)\d{2})\b/gi;
    return [...new Set((text.match(pattern) || []).map((d) => d.trim()))].slice(0, 5);
  },

  extractLocations(text = '') {
    return KNOWN_LOCATIONS.filter((loc) =>
      new RegExp(`\\b${loc}\\b`, 'i').test(text),
    );
  },

  detectRedFlags(text = '') {
    const lower = text.toLowerCase();
    const flags = [];
    if (URGENCY_MARKERS.some((m) => lower.includes(m))) {
      flags.push('Desakan untuk menyebarkan pesan (“sebarkan sebelum dihapus”) — pola klasik pesan berantai hoaks.');
    }
    if (ABSOLUTE_MARKERS.some((m) => lower.includes(m))) {
      flags.push('Klaim absolut tanpa pengecualian (mis. “100%”, “dijamin sembuh”) — bukti ilmiah hampir tidak pernah seabsolut itu.');
    }
    if (SOURCELESS_MARKERS.some((m) => lower.includes(m))) {
      flags.push('Sumber tidak jelas atau anonim, sehingga klaim sulit ditelusuri dan diverifikasi.');
    }
    const letters = text.replace(/[^A-Za-z]/g, '');
    if (letters.length > 20) {
      const upper = letters.replace(/[^A-Z]/g, '').length;
      if (upper / letters.length > 0.45) {
        flags.push('Penggunaan huruf kapital berlebihan untuk menekan emosi pembaca.');
      }
    }
    if ((text.match(/!/g) || []).length >= 3) {
      flags.push('Banyak tanda seru — gaya bahasa sensasional, bukan gaya pemberitaan tepercaya.');
    }
    if (/\b(otp|pin|kata sandi|password)\b/i.test(text)) {
      flags.push('Menyebut kode OTP/PIN/kata sandi — waspada modus penipuan; jangan pernah membagikannya.');
    }
    return flags;
  },

  /** Ringkasan analisis linguistik lengkap untuk satu klaim. */
  analyzeLanguage(text = '') {
    const cleaned = this.cleanText(text);
    return {
      cleaned,
      keywords: this.extractKeywords(cleaned),
      claimType: this.detectClaimType(cleaned),
      entities: this.extractEntities(cleaned),
      dates: this.extractDates(cleaned),
      locations: this.extractLocations(cleaned),
      redFlags: this.detectRedFlags(text),
      possibleOldNews: this.extractDates(cleaned).some((d) => {
        const year = Number((d.match(/(19|20)\d{2}/) || [])[0]);
        return year && year < new Date().getFullYear() - 1;
      }),
    };
  },
};
