import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { Breadcrumb, Seo } from '../../components/common/ui.jsx';
import { QUIZ_QUESTIONS } from '../../data/seed.js';
import { QuizService } from '../../services/domain.js';
import { cx, formatDate } from '../../utils/helpers.js';

export default function Quiz() {
  const { user, toast } = useApp();
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [finished, setFinished] = useState(false);
  const [tick, setTick] = useState(0);

  const history = useMemo(
    () => (user ? QuizService.listForUser(user.id) : []),
    [user, tick],
  );
  const question = QUIZ_QUESTIONS[index];
  const score = answers.filter((a) => a.correct).length;

  const start = () => {
    setStarted(true);
    setIndex(0);
    setSelected(null);
    setAnswers([]);
    setFinished(false);
  };

  const choose = (optionIndex) => {
    if (selected !== null) return;
    setSelected(optionIndex);
    setAnswers((prev) => [...prev, {
      questionId: question.id,
      selected: optionIndex,
      correct: optionIndex === question.answer,
    }]);
  };

  const next = () => {
    if (index + 1 >= QUIZ_QUESTIONS.length) {
      const finalScore = answers.filter((a) => a.correct).length;
      QuizService.saveScore(user?.id, finalScore, QUIZ_QUESTIONS.length);
      setTick((t) => t + 1);
      setFinished(true);
      toast(user ? 'Skor kuis tersimpan di profil Anda.' : 'Kuis selesai! Masuk untuk menyimpan skor berikutnya.');
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
    }
  };

  const evaluation = () => {
    const ratio = score / QUIZ_QUESTIONS.length;
    if (ratio >= 0.85) return { title: 'Luar Biasa — Penjaga Fakta!', text: 'Anda sangat cakap mengenali pola hoaks. Bantu keluarga dan teman Anda dengan kebiasaan verifikasi yang sama.' };
    if (ratio >= 0.6) return { title: 'Bagus — Hampir Mahir', text: 'Dasar literasi digital Anda kuat. Perdalam lewat artikel edukasi untuk menutup celah yang tersisa.' };
    if (ratio >= 0.4) return { title: 'Cukup — Terus Berlatih', text: 'Anda sudah mengenali sebagian pola hoaks. Baca artikel tips mengenali hoaks lalu coba lagi.' };
    return { title: 'Awal yang Baik untuk Belajar', text: 'Tidak apa-apa — literasi digital adalah keterampilan yang dilatih. Mulai dari artikel edukasi kami.' };
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Seo title="Kuis Literasi Digital" description="Uji kemampuan mengenali hoaks, phishing, dan clickbait lewat kuis interaktif CekFakta." />
      <Breadcrumb items={[{ label: 'Beranda', to: '/' }, { label: 'Kuis Literasi' }]} />

      {!started ? (
        <motion.section initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} className="card overflow-hidden">
          <div className="bg-gradient-to-br from-primary via-secondary to-emerald-600 p-8 text-center text-white sm:p-10">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-white/15">
              <Trophy className="h-8 w-8 text-amber-300" />
            </span>
            <h1 className="mt-5 text-3xl font-extrabold tracking-tight">Kuis Literasi Digital</h1>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-blue-100">
              {QUIZ_QUESTIONS.length} pertanyaan pilihan ganda tentang hoaks, phishing,
              clickbait, dan keamanan akun — lengkap dengan penjelasan setiap jawaban.
            </p>
            <button type="button" onClick={start} className="btn-primary mt-6 !bg-white !px-7 !py-3.5 !text-primary hover:!bg-blue-50">
              Mulai Kuis <ArrowRight className="h-4 w-4" />
            </button>
            {!user && (
              <p className="mt-3 text-xs text-blue-100">
                Anda bermain sebagai tamu. <Link to="/login" className="font-bold underline">Masuk</Link> agar riwayat skor tersimpan.
              </p>
            )}
          </div>
          {user && history.length > 0 && (
            <div className="p-6 sm:p-8">
              <h2 className="font-extrabold">Riwayat Skor Anda</h2>
              <ul className="mt-3 space-y-2">
                {history.slice(0, 5).map((entry) => (
                  <li key={entry.id} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-sm ring-1 ring-appborder dark:bg-slate-800/60 dark:ring-slate-800">
                    <span className="font-semibold">Skor {entry.score}/{entry.total}</span>
                    <span className="text-slate-400">{formatDate(entry.createdAt, true)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.section>
      ) : finished ? (
        <motion.section initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="card p-8 text-center sm:p-10">
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-50 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:ring-amber-500/30">
            <Trophy className="h-10 w-10 text-amber-500" />
          </span>
          <p className="mt-5 text-5xl font-extrabold">
            {score}<span className="text-2xl text-slate-400">/{QUIZ_QUESTIONS.length}</span>
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight">{evaluation().title}</h2>
          <p className="mx-auto mt-2 max-w-md leading-relaxed text-slate-500 dark:text-slate-400">{evaluation().text}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {QUIZ_QUESTIONS.map((q, i) => (
              <span
                key={q.id}
                title={`Soal ${i + 1}: ${answers[i]?.correct ? 'Benar' : 'Salah'}`}
                className={cx(
                  'flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold ring-1',
                  answers[i]?.correct
                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:ring-emerald-500/30'
                    : 'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/10 dark:ring-rose-500/30',
                )}
              >
                {i + 1}
              </span>
            ))}
          </div>
          <div className="mt-8 flex flex-col justify-center gap-2 sm:flex-row">
            <button type="button" onClick={start} className="btn-primary">
              <RotateCcw className="h-4 w-4" /> Main Lagi
            </button>
            <Link to="/edukasi" className="btn-secondary">Baca Artikel Edukasi</Link>
            <Link to="/cek-fakta" className="btn-secondary">Periksa Klaim</Link>
          </div>
        </motion.section>
      ) : (
        <section className="card p-6 sm:p-8">
          <div className="flex items-center justify-between text-sm font-semibold text-slate-500">
            <span>Pertanyaan {index + 1} dari {QUIZ_QUESTIONS.length}</span>
            <span>Skor sementara: {score}</span>
          </div>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-primary to-emerald-500"
              animate={{ width: `${((index + (selected !== null ? 1 : 0)) / QUIZ_QUESTIONS.length) * 100}%` }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
            />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={question.id}
              initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -28 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="mt-7 text-xl font-extrabold leading-snug">{question.question}</h2>
              <div className="mt-5 space-y-2.5" role="radiogroup" aria-label="Pilihan jawaban">
                {question.options.map((option, optionIndex) => {
                  const isSelected = selected === optionIndex;
                  const isCorrect = optionIndex === question.answer;
                  const revealed = selected !== null;
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={revealed}
                      onClick={() => choose(optionIndex)}
                      className={cx(
                        'flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left text-sm font-medium ring-1 transition active:scale-[0.99]',
                        !revealed && 'bg-white ring-appborder hover:ring-primary/60 dark:bg-slate-900 dark:ring-slate-700',
                        revealed && isCorrect && 'bg-emerald-50 text-emerald-800 ring-emerald-300 dark:bg-emerald-500/10 dark:text-emerald-200 dark:ring-emerald-500/40',
                        revealed && isSelected && !isCorrect && 'bg-rose-50 text-rose-800 ring-rose-300 dark:bg-rose-500/10 dark:text-rose-200 dark:ring-rose-500/40',
                        revealed && !isSelected && !isCorrect && 'opacity-55 ring-appborder dark:ring-slate-800',
                      )}
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-extrabold dark:bg-slate-800">
                        {String.fromCharCode(65 + optionIndex)}
                      </span>
                      <span className="flex-1">{option}</span>
                      {revealed && isCorrect && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />}
                      {revealed && isSelected && !isCorrect && <XCircle className="h-5 w-5 shrink-0 text-rose-500" />}
                    </button>
                  );
                })}
              </div>

              <AnimatePresence>
                {selected !== null && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className={cx(
                      'mt-5 rounded-3xl p-5 text-sm leading-relaxed ring-1',
                      selected === question.answer
                        ? 'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-200 dark:ring-emerald-500/30'
                        : 'bg-rose-50 text-rose-800 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-200 dark:ring-rose-500/30',
                    )}
                    role="status"
                  >
                    <strong>{selected === question.answer ? 'Benar! ' : 'Kurang tepat. '}</strong>
                    {question.explanation}
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                type="button"
                onClick={next}
                disabled={selected === null}
                className="btn-primary mt-6 w-full !py-3.5 disabled:opacity-50"
              >
                {index + 1 >= QUIZ_QUESTIONS.length ? 'Lihat Hasil Akhir' : 'Pertanyaan Berikutnya'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          </AnimatePresence>
        </section>
      )}
    </div>
  );
}
