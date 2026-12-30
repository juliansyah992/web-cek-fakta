// Ekspor hasil analisis ke PDF (jsPDF, dimuat lazy agar bundle awal ringan).
import { STATUS } from '../data/seed.js';
import { formatDate } from './helpers.js';

export async function exportCheckToPdf(check) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const margin = 18;
  const width = 210 - margin * 2;
  let y = 20;

  const write = (text, size = 11, style = 'normal', gap = 6) => {
    doc.setFont('helvetica', style);
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(String(text), width);
    lines.forEach((line) => {
      if (y > 275) { doc.addPage(); y = 20; }
      doc.text(line, margin, y);
      y += gap;
    });
  };

  doc.setFillColor(29, 78, 216);
  doc.rect(0, 0, 210, 14, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('CekFakta — Periksa Sebelum Percaya', margin, 9.5);
  doc.setTextColor(15, 23, 42);
  y = 26;

  write('Laporan Hasil Pemeriksaan Fakta (Simulasi)', 16, 'bold', 8);
  write(`Tanggal pemeriksaan: ${formatDate(check.createdAt, true)}`, 10);
  write(`Sumber klaim: ${check.source || 'Lainnya'}`, 10);
  write(`Status: ${STATUS[check.status]?.label || check.status}`, 12, 'bold', 7);
  write(`Tingkat keyakinan sistem: ${check.confidence}%`, 11);
  y += 2;
  write('Klaim yang diperiksa', 12, 'bold', 7);
  write(`“${check.claim}”`, 11);
  y += 2;
  write('Ringkasan analisis', 12, 'bold', 7);
  write(check.summary, 11);
  y += 2;
  write('Alasan penentuan status', 12, 'bold', 7);
  (check.reasoning || []).forEach((r) => write(`- ${r}`, 10.5));
  y += 2;
  write('Kata kunci', 12, 'bold', 7);
  write((check.keywords || []).join(', ') || '-', 10.5);
  y += 2;
  write('Referensi', 12, 'bold', 7);
  (check.references || []).forEach((ref) => {
    write(`- ${ref.name} (${ref.relation}): ${ref.title}`, 10.5);
    write(`  ${ref.url}`, 9.5);
  });
  y += 2;
  write('Saran verifikasi lanjutan', 12, 'bold', 7);
  (check.advice || []).forEach((a) => write(`- ${a}`, 10.5));
  y += 4;
  write(check.disclaimer, 9, 'italic', 5);
  write('Dokumen ini dihasilkan otomatis oleh aplikasi CekFakta (mode simulasi).', 9, 'italic', 5);

  doc.save(`cekfakta-hasil-${check.id}.pdf`);
}
