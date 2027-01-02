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

function getQuestionType(q: QuizQuestion) {
  return q.type ?? "single";
}

function getRightOptions(q: QuizQuestion): string[] {
  if (q.rightOptions?.length) return q.rightOptions;
  return (q.pairs ?? []).map((p) => p.right);
}

function isObjectiveCorrect(
  q: QuizQuestion,
  singleSelected: Record<string, number>,
  complexSelected: Record<string, number[]>,
  matchingSelected: Record<string, Record<string, string>>
): boolean {
  const type = getQuestionType(q);
  if (type === "single") {
    return singleSelected[q.id] === q.answerIndex;
  }
  if (type === "complex") {
    const picked = [...(complexSelected[q.id] ?? [])].sort((a, b) => a - b);
    const target = [...(q.answerIndices ?? [])].sort((a, b) => a - b);
    if (target.length === 0 || picked.length !== target.length) return false;
    return target.every((val, idx) => picked[idx] === val);
  }
  if (type === "matching") {
    const pairs = q.pairs ?? [];
    if (pairs.length === 0) return false;
    const answers = matchingSelected[q.id] ?? {};
    return pairs.every((pair) => answers[pair.left] === pair.right);
  }
  return false;
}

function isObjectiveAnswered(
  q: QuizQuestion,
  singleSelected: Record<string, number>,
  complexSelected: Record<string, number[]>,
  matchingSelected: Record<string, Record<string, string>>
): boolean {
  const type = getQuestionType(q);
  if (type === "single") {
    return singleSelected[q.id] !== undefined;
  }
  if (type === "complex") {
    return (complexSelected[q.id] ?? []).length > 0;
  }
  if (type === "matching") {
    const pairs = q.pairs ?? [];
    const answers = matchingSelected[q.id] ?? {};
    return pairs.length > 0 && pairs.every((p) => Boolean(answers[p.left]));
  }
  return false;
}

function typeLabel(type: ReturnType<typeof getQuestionType>): {
  label: string;
  classes: string;
} {
  switch (type) {
    case "complex":
      return {
        label: "PG Kompleks",
        classes: "bg-sky-50 text-[#0284C7] border border-sky-200",
      };
    case "matching":
      return {
        label: "Mencocokkan",
        classes: "bg-amber-50 text-amber-800 border border-amber-200",
      };
    case "essay":
      return {
        label: "Esai",
        classes: "bg-teal-50 text-[#0F766E] border border-teal-200",
      };
    default:
      return {
        label: "PG Biasa",
        classes: "bg-slate-100 text-[#334155] border border-slate-200",
      };
  }
}

export default function QuizEngine({
  subjectSlug,
  grade,
  chapterId,
  chapterTitle,
  questions,
  onBestScoreChange,
}: QuizEngineProps) {
  const [singleSelected, setSingleSelected] = useState<Record<string, number>>(
    {}
  );
  const [complexSelected, setComplexSelected] = useState<
    Record<string, number[]>
  >({});
  const [matchingSelected, setMatchingSelected] = useState<
    Record<string, Record<string, string>>
  >({});
  const [essayAnswers, setEssayAnswers] = useState<Record<string, string>>({});
  const [openRubrics, setOpenRubrics] = useState<Record<string, boolean>>({});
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

  const objectiveQuestions = questions.filter(
    (q) => getQuestionType(q) !== "essay"
  );
  const essayQuestions = questions.filter(
    (q) => getQuestionType(q) === "essay"
  );

  const answeredObjectiveCount = objectiveQuestions.filter((q) =>
    isObjectiveAnswered(q, singleSelected, complexSelected, matchingSelected)
  ).length;
  const correctCount = objectiveQuestions.filter((q) =>
    isObjectiveCorrect(q, singleSelected, complexSelected, matchingSelected)
  ).length;
  const currentScore = formatScorePercent(
    correctCount,
    objectiveQuestions.length
  );

  function handleSelectSingle(questionId: string, optionIndex: number) {
    if (submitted) return;
    setSingleSelected((prev) => ({ ...prev, [questionId]: optionIndex }));
  }

  function handleToggleComplex(questionId: string, optionIndex: number) {
    if (submitted) return;
    setComplexSelected((prev) => {
      const current = prev[questionId] ?? [];
      const exists = current.includes(optionIndex);
      const next = exists
        ? current.filter((idx) => idx !== optionIndex)
        : [...current, optionIndex].sort((a, b) => a - b);
      return { ...prev, [questionId]: next };
    });
  }

  function handleSelectMatching(
    questionId: string,
    leftItem: string,
    rightValue: string
  ) {
    if (submitted) return;
    setMatchingSelected((prev) => ({
      ...prev,
      [questionId]: {
        ...(prev[questionId] ?? {}),
        [leftItem]: rightValue,
      },
    }));
  }

  function handleToggleRubric(questionId: string) {
    setOpenRubrics((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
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
    setSingleSelected({});
    setComplexSelected({});
    setMatchingSelected({});
    setSubmitted(false);
    setCopyFeedback(null);
  }

  async function handleCopySummary() {
    const now = new Date().toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
    const essayFilled = essayQuestions.filter(
      (q) => (essayAnswers[q.id] ?? "").trim().length > 0
    ).length;
    const summary = [
      `Rekap Nilai Evaluasi — ${chapterTitle}`,
      `E-Modul SMAM 18 Jakarta`,
      `Tanggal: ${now}`,
      `Benar (PG): ${correctCount}/${objectiveQuestions.length}`,
      `Skor Pilihan Ganda: ${currentScore}`,
      `Skor Tertinggi PG: ${bestScore ?? currentScore}`,
      `Esai Diisi: ${essayFilled}/${essayQuestions.length}`,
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
      aria-label="Evaluasi pemahaman konsep"
      className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs"
    >
      <div className="px-4 sm:px-5 py-4 bg-[#f8fafc] border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-[#0f2942] text-base sm:text-lg">
            Evaluasi Pemahaman Konsep
          </h3>
          <p className="text-xs sm:text-sm text-[#64748b] mt-0.5">
            {objectiveQuestions.length} Pilihan Ganda
            {essayQuestions.length > 0 ? ` + ${essayQuestions.length} Esai` : ""}{" "}
            &middot; Terjawab PG {answeredObjectiveCount}/
            {objectiveQuestions.length}
          </p>
        </div>
        {bestScore !== null ? (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-semibold text-[#047857]">
            <span>Skor Tertinggi PG: {bestScore}</span>
          </div>
        ) : null}
      </div>

      <div className="p-4 sm:p-5 space-y-8">
        {/* BAGIAN A: PILIHAN GANDA */}
        <div className="space-y-6">
          <div className="border-b border-slate-200 pb-2">
            <h4 className="text-sm sm:text-base font-extrabold text-[#0f2942]">
              Bagian A &mdash; Pilihan Ganda ({objectiveQuestions.length} Soal)
            </h4>
            <p className="text-xs text-[#64748b] mt-0.5">
              Terdiri atas PG Biasa, PG Kompleks (pilih lebih dari satu jawaban
              benar), dan Mencocokkan.
            </p>
          </div>

          {objectiveQuestions.map((q, index) => {
            const qType = getQuestionType(q);
            const badge = typeLabel(qType);
            const isCorrect = isObjectiveCorrect(
              q,
              singleSelected,
              complexSelected,
              matchingSelected
            );

            return (
              <fieldset key={q.id} className="space-y-3 min-w-0">
                <legend className="text-sm sm:text-base font-semibold text-[#0f2942] leading-relaxed w-full">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#0f2942] text-white text-xs font-bold mr-2 align-middle">
                    {index + 1}
                  </span>
                  <span>{q.question}</span>
                  <span className="inline-flex flex-wrap items-center gap-1.5 ml-2 align-middle">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${badge.classes}`}
                    >
                      {badge.label}
                    </span>
                    {q.difficulty ? (
                      <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-slate-100 text-[#64748b]">
                        {q.difficulty}
                      </span>
                    ) : null}
                  </span>
                </legend>

                {/* PG BIASA */}
                {qType === "single" ? (
                  <div className="grid gap-2 sm:pl-8">
                    {(q.options ?? []).map((opt, optIdx) => {
                      const active = singleSelected[q.id] === optIdx;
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
                          classes =
                            "border-slate-200 bg-slate-50 text-[#64748b]";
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
                          onClick={() => handleSelectSingle(q.id, optIdx)}
                          aria-pressed={active}
                          className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-sm transition-colors flex items-start gap-2.5 ${classes}`}
                        >
                          <span className="font-bold shrink-0">
                            {OPTION_LETTERS[optIdx] ?? optIdx + 1}.
                          </span>
                          <span className="flex-1 min-w-0 break-words">
                            {opt}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : null}

                {/* PG KOMPLEKS */}
                {qType === "complex" ? (
                  <div className="space-y-2 sm:pl-8">
                    <p className="text-[11px] font-semibold text-[#0284C7]">
                      Petunjuk: klik semua pernyataan yang benar (boleh lebih
                      dari satu).
                    </p>
                    <div className="grid gap-2">
                      {(q.options ?? []).map((opt, optIdx) => {
                        const pickedList = complexSelected[q.id] ?? [];
                        const active = pickedList.includes(optIdx);
                        const isAnswer = (q.answerIndices ?? []).includes(
                          optIdx
                        );
                        let classes =
                          "border-slate-200 bg-white text-[#1e293b] hover:border-[#0284C7]";

                        if (submitted) {
                          if (isAnswer && active) {
                            classes =
                              "border-[#047857] bg-emerald-50 text-[#047857] font-medium";
                          } else if (isAnswer && !active) {
                            classes =
                              "border-amber-400 bg-amber-50 text-amber-900 font-medium";
                          } else if (!isAnswer && active) {
                            classes =
                              "border-[#dc2626] bg-red-50 text-[#dc2626]";
                          } else {
                            classes =
                              "border-slate-200 bg-slate-50 text-[#64748b]";
                          }
                        } else if (active) {
                          classes =
                            "border-[#0284C7] bg-sky-50 text-[#0f2942] font-medium ring-1 ring-[#0284C7]";
                        }

                        return (
                          <button
                            key={`${q.id}-${optIdx}`}
                            type="button"
                            disabled={submitted}
                            onClick={() => handleToggleComplex(q.id, optIdx)}
                            aria-pressed={active}
                            className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-sm transition-colors flex items-start gap-2.5 ${classes}`}
                          >
                            <span
                              aria-hidden="true"
                              className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 text-[10px] font-bold ${
                                active
                                  ? "bg-[#0284C7] border-[#0284C7] text-white"
                                  : "bg-white border-slate-400 text-transparent"
                              }`}
                            >
                              ✓
                            </span>
                            <span className="flex-1 min-w-0 break-words">
                              {opt}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                {/* PG MENCOCOKKAN */}
                {qType === "matching" ? (
                  <div className="space-y-2.5 sm:pl-8">
                    <p className="text-[11px] font-semibold text-amber-800">
                      Petunjuk: pilih pasangan yang tepat dari menu di sebelah
                      kanan setiap pernyataan.
                    </p>
                    {(q.pairs ?? []).map((pair, pIdx) => {
                      const chosen = matchingSelected[q.id]?.[pair.left] ?? "";
                      const pairCorrect = chosen === pair.right;
                      const options = getRightOptions(q);
                      return (
                        <div
                          key={`${q.id}-pair-${pIdx}`}
                          className={`rounded-lg border p-3 flex flex-col md:flex-row md:items-center justify-between gap-2.5 ${
                            submitted
                              ? pairCorrect
                                ? "border-[#047857] bg-emerald-50/70"
                                : "border-[#dc2626] bg-red-50/70"
                              : "border-slate-200 bg-slate-50/70"
                          }`}
                        >
                          <div className="text-sm font-semibold text-[#0f2942] min-w-0 flex-1 break-words">
                            <span className="text-xs font-bold text-[#B88928] mr-1.5">
                              {pIdx + 1}.
                            </span>
                            {pair.left}
                          </div>
                          <div className="w-full md:w-[54%] min-w-0 space-y-1">
                            <select
                              aria-label={`Pasangan untuk ${pair.left}`}
                              disabled={submitted}
                              value={chosen}
                              onChange={(e) =>
                                handleSelectMatching(
                                  q.id,
                                  pair.left,
                                  e.target.value
                                )
                              }
                              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-[#0f2942] focus:outline-none focus:border-[#0e7490] focus:ring-2 focus:ring-[#0e7490]/20 disabled:bg-slate-100"
                            >
                              <option value="">-- Pilih pasangan --</option>
                              {options.map((rightOpt) => (
                                <option key={rightOpt} value={rightOpt}>
                                  {rightOpt}
                                </option>
                              ))}
                            </select>
                            {submitted && !pairCorrect ? (
                              <p className="text-[11px] font-semibold text-[#047857]">
                                Jawaban tepat: {pair.right}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : null}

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
                  Hasil Bagian A (Pilihan Ganda)
                </p>
                <p className="text-2xl font-extrabold mt-0.5">
                  Skor {currentScore}{" "}
                  <span className="text-sm font-medium text-slate-300">
                    ({correctCount} dari {objectiveQuestions.length} benar)
                  </span>
                </p>
                {essayQuestions.length > 0 ? (
                  <p className="text-xs text-slate-300 mt-1">
                    {essayQuestions.length} soal esai di Bagian B dinilai
                    terpisah menggunakan rubrik pembahasan.
                  </p>
                ) : null}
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
                  Ulangi PG
                </button>
              </div>
            </div>
          ) : (
            <div className="no-print flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <p className="text-xs text-[#64748b]">
                Jawab seluruh {objectiveQuestions.length} soal pilihan ganda
                lalu tekan tombol periksa untuk melihat skor &amp; pembahasan.
              </p>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={answeredObjectiveCount < objectiveQuestions.length}
                className="px-5 py-2.5 rounded-lg bg-[#0e7490] hover:bg-[#0b5d73] disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
              >
                Periksa Jawaban PG
              </button>
            </div>
          )}

          {copyFeedback ? (
            <p role="status" className="text-xs font-medium text-[#047857]">
              {copyFeedback}
            </p>
          ) : null}
        </div>

        {/* BAGIAN B: ESAI / URAIAN */}
        {essayQuestions.length > 0 ? (
          <div className="space-y-6 pt-6 border-t border-slate-200">
            <div className="border-b border-slate-200 pb-2">
              <h4 className="text-sm sm:text-base font-extrabold text-[#0f2942]">
                Bagian B &mdash; Esai / Uraian ({essayQuestions.length} Soal)
              </h4>
              <p className="text-xs text-[#64748b] mt-0.5">
                Tuliskan alasan atau langkah hitunganmu, lalu buka rubrik
                pembahasan untuk memeriksa ketepatan konsep.
              </p>
            </div>

            {essayQuestions.map((q, idx) => {
              const isOpen = Boolean(openRubrics[q.id]);
              return (
                <article key={q.id} className="space-y-2.5 min-w-0">
                  <div className="text-sm sm:text-base font-semibold text-[#0f2942] leading-relaxed">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#0F766E] text-white text-xs font-bold mr-2 align-middle">
                      {objectiveQuestions.length + idx + 1}
                    </span>
                    <span>{q.question}</span>
                    <span className="inline-flex flex-wrap items-center gap-1.5 ml-2 align-middle">
                      <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-teal-50 text-[#0F766E] border border-teal-200">
                        Esai
                      </span>
                      {q.difficulty ? (
                        <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-slate-100 text-[#64748b]">
                          {q.difficulty}
                        </span>
                      ) : null}
                    </span>
                  </div>

                  <div className="sm:pl-8 space-y-2">
                    <textarea
                      rows={3}
                      value={essayAnswers[q.id] ?? ""}
                      onChange={(e) =>
                        setEssayAnswers((prev) => ({
                          ...prev,
                          [q.id]: e.target.value,
                        }))
                      }
                      placeholder="Tuliskan jawaban, langkah hitungan, dan kesimpulanmu di sini..."
                      className="w-full rounded-lg border border-slate-300 bg-[#f8fafc] p-3 text-sm text-[#1e293b] focus:outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20"
                    />
                    <button
                      type="button"
                      onClick={() => handleToggleRubric(q.id)}
                      aria-expanded={isOpen}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#0F766E]/40 bg-teal-50 hover:bg-teal-100 text-[#0F766E] text-xs font-bold transition-colors"
                    >
                      <span>
                        {isOpen
                          ? "Sembunyikan Pembahasan / Rubrik"
                          : "Lihat Pembahasan / Rubrik"}
                      </span>
                    </button>

                    {isOpen ? (
                      <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs sm:text-sm space-y-1.5">
                        {q.rubric ? (
                          <p className="text-[#0f2942] leading-relaxed">
                            <strong className="text-[#047857]">Rubrik:</strong>{" "}
                            {q.rubric}
                          </p>
                        ) : null}
                        <p className="text-[#334155] leading-relaxed">
                          <strong className="text-[#0f2942]">
                            Pembahasan:
                          </strong>{" "}
                          {q.explanation}
                        </p>
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}
      </div>
    </section>
  );
}
