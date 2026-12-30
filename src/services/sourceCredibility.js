// SourceCredibilityService — menilai kredibilitas sumber referensi.
// Skor 0–100 pada data demonstrasi ditetapkan kurator; pada sistem
// produksi skor dihitung dari rekam jejak, transparansi redaksi,
// dan kepatuhan pada kode etik jurnalistik.

export const SourceCredibilityService = {
  score(reference) {
    if (!reference) return 0;
    const base = Number(reference.credibility) || 50;
    return Math.max(0, Math.min(100, base));
  },
  label(score) {
    if (score >= 90) return 'Sangat tepercaya';
    if (score >= 75) return 'Tepercaya';
    if (score >= 55) return 'Cukup tepercaya';
    return 'Perlu kehati-hatian';
  },
  average(references = []) {
    if (!references.length) return 0;
    return Math.round(
      references.reduce((sum, ref) => sum + this.score(ref), 0) / references.length,
    );
  },
};
