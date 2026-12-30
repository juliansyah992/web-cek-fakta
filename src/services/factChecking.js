// ============================================================
// FactCheckingService — mesin pemeriksaan fakta SIMULASI.
//
// Aturan transparan (dijelaskan juga di UI & README):
// 1. Klaim dianalisis secara linguistik (kata kunci, jenis klaim,
//    entitas, tanggal, lokasi, tanda bahaya).
// 2. Vonis "Terverifikasi"/"Tidak Akurat" HANYA diberikan bila
//    klaim cocok kuat (seluruh kelompok pola) dengan entri basis
//    pengetahuan demonstrasi yang memiliki referensi tepercaya.
// 3. Klaim lain — seberapa pun mencurigakan gaya bahasanya —
//    berstatus "Belum Terverifikasi". Kata tertentu saja tidak
//    pernah cukup untuk menyatakan benar/salah.
// 4. Confidence score dihitung dari kekuatan kecocokan pola,
//    kredibilitas referensi, dan konsistensi antar-referensi —
//    bukan angka acak. Faktor perhitungannya ditampilkan ke user.
// 5. Opini, prediksi, dan satire tidak disamakan dengan fakta.
//
// Ini BUKAN verifikasi faktual sungguhan dan bukan AI produksi.
// ============================================================
import { KNOWLEDGE_BASE } from '../data/seed.js';
import { AIAnalysisService } from './aiAnalysis.js';
import { ReferenceManagementService } from './referenceManagement.js';
import { SourceCredibilityService } from './sourceCredibility.js';
import { sanitizeText } from '../utils/helpers.js';

export const DISCLAIMER =
  'Hasil analisis otomatis merupakan bantuan awal dalam pemeriksaan informasi dan tidak dapat dianggap sebagai kebenaran mutlak tanpa bukti serta sumber pembanding yang dapat diverifikasi.';

export const SCAN_STAGES = [
  'Validating Text',
  'Cleaning Characters',
  'Extracting Keywords',
  'Finding Main Claims',
  'Cross-checking References',
  'Generating Results',
];

function matchKnowledgeBase(claimLower) {
  let best = null;
  for (const entry of KNOWLEDGE_BASE) {
    const matchedGroups = entry.matchGroups.filter((group) =>
      group.some((term) => claimLower.includes(term)),
    ).length;
    const ratio = matchedGroups / entry.matchGroups.length;
    if (!best || ratio > best.ratio) best = { entry, matchedGroups, ratio };
  }
  return best;
}

function withRelation(reference, relation) {
  if (!reference) return null;
  return { ...reference, relation };
}

export const FactCheckingService = {
  validate(claim = '') {
    const text = sanitizeText(claim);
    if (!text) return { valid: false, error: 'Teks klaim tidak boleh kosong.' };
    if (text.length < 15) {
      return { valid: false, error: 'Klaim terlalu pendek. Tulis minimal 15 karakter agar dapat dianalisis.' };
    }
    if (text.length > 2000) {
      return { valid: false, error: 'Klaim terlalu panjang. Maksimal 2.000 karakter.' };
    }
    return { valid: true, text };
  },

  analyze(rawClaim, source = 'Lainnya') {
    const { text: claim } = this.validate(rawClaim);
    const language = AIAnalysisService.analyzeLanguage(claim);
    const match = matchKnowledgeBase(claim.toLowerCase());
    const strongMatch = match && match.ratio === 1;

    let status = 'BELUM_TERVERIFIKASI';
    let summary;
    let reasoning = [];
    let advice = [];
    let supporting = [];
    let refuting = [];
    let references = [];
    let confidence;
    let confidenceFactors = [];

    if (strongMatch) {
      const { entry } = match;
      status = entry.verdict;
      summary = entry.summary;
      reasoning = [
        entry.reasoning,
        `Klaim cocok dengan topik basis pengetahuan demonstrasi: ${entry.topic}.`,
        ...language.redFlags,
      ];
      advice = [entry.advice, 'Buka referensi di bawah dan bandingkan isi klaim dengan sumber resminya.'];
      supporting = entry.supporting
        .map((id) => withRelation(ReferenceManagementService.get(id), 'Mendukung klaim'))
        .filter(Boolean);
      refuting = entry.refuting
        .map((id) => withRelation(ReferenceManagementService.get(id), 'Membantah klaim'))
        .filter(Boolean);
      references = [...supporting, ...refuting];

      const credibility = SourceCredibilityService.average(references);
      const consistency = references.length >= 2 ? 6 : 2;
      confidence = Math.round(
        Math.min(98, entry.confidence * 0.7 + credibility * 0.24 + consistency),
      );
      if (status === 'BELUM_TERVERIFIKASI') confidence = Math.min(confidence, 55);
      confidenceFactors = [
        `Kecocokan pola klaim: ${match.matchedGroups}/${entry.matchGroups.length} kelompok pola terpenuhi`,
        `Rata-rata kredibilitas referensi: ${credibility}/100`,
        `Konsistensi antar-referensi: ${references.length} sumber tepercaya terkait`,
      ];
    } else {
      summary =
        'Bukti yang tersedia dalam basis pengetahuan demonstrasi belum cukup untuk menyimpulkan klaim ini benar atau salah. Status yang jujur untuk klaim ini adalah Belum Terverifikasi.';
      reasoning = [
        'Tidak ditemukan kecocokan kuat dengan klaim yang sudah terdokumentasi dalam basis pengetahuan demonstrasi.',
        ...(match && match.ratio >= 0.5
          ? [`Ada kemiripan topik (${match.entry.topic}), tetapi pola klaim belum lengkap sehingga vonis tidak diberikan.`]
          : []),
        ...(language.claimType !== 'Klaim faktual (dapat diuji)'
          ? [`Pernyataan terdeteksi sebagai ${language.claimType.toLowerCase()}; jenis pernyataan ini tidak dinilai benar/salah seperti fakta.`]
          : []),
        ...language.redFlags,
      ];
      advice = [
        'Cari klaim yang sama di TurnBackHoax.id atau CekFakta.com.',
        'Bandingkan pemberitaan media tepercaya yang independen.',
        'Periksa tanggal, lokasi, dan konteks asli foto/video bila ada.',
        'Jangan meneruskan klaim ini sebelum ada bukti pembanding yang jelas.',
      ];
      references = ['ref_turnbackhoax', 'ref_cekfakta']
        .map((id) => withRelation(ReferenceManagementService.get(id), 'Sumber pemeriksaan lanjutan'))
        .filter(Boolean);
      const partial = match ? match.ratio : 0;
      confidence = Math.round(28 + partial * 22 + (language.redFlags.length ? 4 : 0));
      confidenceFactors = [
        'Tidak ada kecocokan pola yang lengkap dengan basis pengetahuan',
        `Kemiripan topik terdekat: ${Math.round(partial * 100)}%`,
        'Referensi yang ditampilkan adalah sumber pemeriksaan lanjutan, bukan bukti pendukung/pembantah',
      ];
    }

    if (language.possibleOldNews) {
      reasoning.push('Klaim menyebut tahun lama — waspadai kemungkinan berita/foto lama yang diedarkan ulang.');
    }

    return {
      claim,
      source,
      status,
      confidence,
      confidenceFactors,
      keywords: language.keywords,
      claimType: language.claimType,
      entities: language.entities,
      dates: language.dates,
      locations: language.locations,
      redFlags: language.redFlags,
      summary,
      reasoning,
      advice,
      supporting,
      refuting,
      references,
      matchedTopic: strongMatch ? match.entry.topic : null,
      isSimulation: true,
      disclaimer: DISCLAIMER,
    };
  },
};
