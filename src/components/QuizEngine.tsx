"use client";

import { useEffect, useState } from "react";
import { formatScorePercent } from "@/lib/format";
import {
  readChapterProgress,
  writeChapterProgress,
} from "@/lib/safeStorage";
import type { QuizQuestion } from "@/types/emodul";

interface QuizEngineProps {
  subjectSlug: string;
  grade: string;
  chapterId: string;
  chapterTitle: string;
  questions: QuizQuestion[];
  onBestScoreChange?: (score: number) => void;
}

const OPTION_LETTERS = ["A", "B", "C", "D", "E"];

export default function QuizEngine({
  subjectSlug,
  grade,
  chapterId,
  chapterTitle,
  questions,
  onBestScoreChange,
}: QuizEngineProps) {
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [bestScore, setBestScore] = useState<number | null>(null);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  useEffect(() => {
    const progress = readChapterProgress(subjectSlug, grade, chapterId);
    setBestScore(progress.bestQuizScore);
  }, [subjectSlug, grade, chapterId]);

  if (!questions.length) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-sm text-[#64748b]">
        Soal evaluasi untuk bab ini sedang disiapkan.
      </div>
    );
  }

  const answeredCount = questions.filter((q) => selected[q.id] !== undefined).length;
  const correctCount = questions.filter(
    (q) => selected[q.id] === q.answerIndex
  ).length;
  const currentScore = formatScorePercent(correctCount, questions.length);

  function handleSelect(questionId: string, optionIndex: number) {
    if (submitted) return;
    setSelected((prev) => ({ ...prev, [questionId]: optionIndex }));
  }

  function handleSubmit() {
    setSubmitted(true);
    const nextBest =
      bestScore === null ? currentScore : Math.max(bestScore, currentScore);
    if (bestScore === null || currentScore > bestScore) {
      setBestScore(nextBest);
      writeChapterProgress(subjectSlug, grade, chapterId, {
        bestQuizScore: nextBest,
      });
      onBestScoreChange?.(nextBest);
    }
  }

  function handleReset() {
    setSelected({});
    setSubmitted(false);
    setCopyFeedback(null);
  }

  async function handleCopySummary() {
    const now = new Date().toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
    const summary = [
      `Rekap Nilai Kuis — ${chapterTitle}`,
      `E-Modul SMAM 18 Jakarta`,
      `Tanggal: ${now}`,
      `Benar: ${correctCount}/${questions.length}`,
      `Skor Percobaan: ${currentScore}`,
      `Skor Tertinggi: ${bestScore ?? currentScore}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summary);
      setCopyFeedback("Rekap nilai disalin!");
    } catch {
      setCopyFeedback("Gagal menyalin otomatis. Silakan catat manual.");
    }
    window.setTimeout(() => setCopyFeedback(null), 3000);
  }

  return (
    <section
      aria-label="Kuis evaluasi bab"
      className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs print-panel"
    >
      <div className="px-5 py-4 bg-[#f8fafc] border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-[#0f2942] text-base sm:text-lg">
            Kuis Pemahaman Konsep
          </h3>
          <p className="text-xs sm:text-sm text-[#64748b] mt-0.5">
            {questions.length} soal pilihan ganda · Terjawab {answeredCount}/
            {questions.length}
          </p>
        </div>
        {bestScore !== null ? (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-semibold text-[#047857]">
            <span>Skor Tertinggi: {bestScore}</span>
          </div>
        ) : null}
      </div>

      <div className="p-5 space-y-6">
        {questions.map((q, index) => {
          const chosen = selected[q.id];
          const isCorrect = chosen === q.answerIndex;
          return (
            <fieldset key={q.id} className="space-y-2.5">
              <legend className="text-sm sm:text-base font-semibold text-[#0f2942] leading-relaxed">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#0f2942] text-white text-xs font-bold mr-2 align-middle">
                  {index + 1}
                </span>
                {q.question}
                {q.difficulty ? (
                  <span className="ml-2 text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-slate-100 text-[#64748b] align-middle">
                    {q.difficulty}
                  </span>
                ) : null}
              </legend>

              <div className="grid gap-2 sm:pl-8">
                {q.options.map((opt, optIdx) => {
                  const active = chosen === optIdx;
                  const isAnswer = optIdx === q.answerIndex;
                  let classes =
                    "border-slate-200 bg-white text-[#1e293b] hover:border-[#0e7490]";

                  if (submitted) {
                    if (isAnswer) {
                      classes =
                        "border-[#047857] bg-emerald-50 text-[#047857] font-medium";
                    } else if (active && !isAnswer) {
                      classes =
                        "border-[#dc2626] bg-red-50 text-[#dc2626]";
                    } else {
                      classes = "border-slate-200 bg-slate-50 text-[#64748b]";
                    }
                  } else if (active) {
                    classes =
                      "border-[#0e7490] bg-cyan-50 text-[#0f2942] font-medium ring-1 ring-[#0e7490]";
                  }

                  return (
                    <button
                      key={`${q.id}-${optIdx}`}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleSelect(q.id, optIdx)}
                      aria-pressed={active}
                      className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-sm transition-colors flex items-start gap-2.5 ${classes}`}
                    >
                      <span className="font-bold shrink-0">
                        {OPTION_LETTERS[optIdx] ?? optIdx + 1}.
                      </span>
                      <span className="flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {submitted ? (
                <div
                  className={`sm:ml-8 rounded-lg p-3 text-xs sm:text-sm border ${
                    isCorrect
                      ? "bg-emerald-50/70 border-emerald-200 text-[#047857]"
                      : "bg-amber-50/80 border-amber-200 text-[#1e293b]"
                  }`}
                >
                  <p className="font-bold">
                    {isCorrect ? "Jawaban tepat!" : "Perlu ditinjau kembali."}
                  </p>
                  <p className="mt-1 leading-relaxed text-[#1e293b]">
                    {q.explanation}
                  </p>
                </div>
              ) : null}
            </fieldset>
          );
        })}

        {submitted ? (
          <div className="rounded-xl bg-[#0f2942] text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-cyan-200 font-semibold">
                Hasil Evaluasi
              </p>
              <p className="text-2xl font-extrabold mt-0.5">
                Skor {currentScore}{" "}
                <span className="text-sm font-medium text-slate-300">
                  ({correctCount} dari {questions.length} benar)
                </span>
              </p>
            </div>
            <div className="no-print flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopySummary}
                className="px-4 py-2 rounded-lg bg-[#0e7490] hover:bg-[#0b5d73] text-white text-sm font-semibold transition-colors"
              >
                Salin Rekap Nilai
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white text-sm font-semibold transition-colors"
              >
                Ulangi
              </button>
            </div>
          </div>
        ) : (
          <div className="no-print flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <p className="text-xs text-[#64748b]">
              Jawab seluruh soal lalu tekan tombol periksa untuk melihat
              pembahasan.
            </p>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={answeredCount < questions.length}
              className="px-5 py-2.5 rounded-lg bg-[#0e7490] hover:bg-[#0b5d73] disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
            >
              Periksa Jawaban
            </button>
          </div>
        )}

        {copyFeedback ? (
          <p role="status" className="text-xs font-medium text-[#047857]">
            {copyFeedback}
          </p>
        ) : null}
      </div>
    </section>
  );
}
