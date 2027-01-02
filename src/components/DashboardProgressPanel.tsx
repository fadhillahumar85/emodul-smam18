"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircleIcon,
  RotateCcwIcon,
} from "@/components/PortalIcons";
import { formatNumberID } from "@/lib/format";
import {
  CORE_STAGE_TABS,
  clearSubjectProgress,
  countCoreStagesCompleted,
  readChapterProgress,
  subscribeChapterProgress,
} from "@/lib/safeStorage";

export interface ProgressChapterItem {
  id: string;
  subjectSlug: string;
  subjectName?: string;
  grade: string;
  order: number;
  title: string;
  semester: 1 | 2;
}

interface DashboardProgressPanelProps {
  chapters: ProgressChapterItem[];
  subjectSlug?: string;
  grade?: string;
  heading?: string;
  totalTabsPerChapter?: number;
  variant?: "full" | "strip";
}

interface ProgressSummary {
  startedCount: number;
  completedCount: number;
  averageQuizScore: number | null;
  quizCount: number;
  overallPercent: number;
  resumeChapter: ProgressChapterItem | null;
  resumeChapterPercent: number;
  resumeTabLabel: string;
}

const TAB_LABELS: Record<string, string> = {
  beranda: "Beranda",
  fenomena: "1. Pemantik",
  lab: "2. Eksplorasi",
  konsep: "3. Konsep",
  evaluasi: "4. Evaluasi",
};

function computeSummary(
  chapters: ProgressChapterItem[],
  totalTabsPerChapter: number
): ProgressSummary {
  if (chapters.length === 0) {
    return {
      startedCount: 0,
      completedCount: 0,
      averageQuizScore: null,
      quizCount: 0,
      overallPercent: 0,
      resumeChapter: null,
      resumeChapterPercent: 0,
      resumeTabLabel: "Beranda",
    };
  }

  let startedCount = 0;
  let completedCount = 0;
  let totalPercentSum = 0;
  const quizScores: number[] = [];

  let latestTimestamp = -1;
  let latestChapter: ProgressChapterItem | null = null;
  let latestChapterPct = 0;
  let latestTab = "beranda";

  for (const chapter of chapters) {
    const progress = readChapterProgress(
      chapter.subjectSlug,
      chapter.grade,
      chapter.id
    );
    const completedStages = countCoreStagesCompleted(progress.visitedTabs);
    const hasStarted =
      completedStages > 0 ||
      progress.hypothesis.trim().length > 0 ||
      progress.commitment.trim().length > 0 ||
      progress.bestQuizScore !== null ||
      Boolean(progress.updatedAt);

    if (hasStarted) {
      startedCount += 1;
      const pct = Math.min(
        100,
        Math.round((completedStages / totalTabsPerChapter) * 100)
      );
      totalPercentSum += pct;
      if (pct >= 100) {
        completedCount += 1;
      }

      const parsedTime = progress.updatedAt ? Date.parse(progress.updatedAt) : 0;
      const safeTime = Number.isNaN(parsedTime) ? 0 : parsedTime;
      if (safeTime >= latestTimestamp) {
        latestTimestamp = safeTime;
        latestChapter = chapter;
        latestChapterPct = pct;
        latestTab = progress.activeTab || "beranda";
      }
    }

    if (progress.bestQuizScore !== null) {
      quizScores.push(progress.bestQuizScore);
    }
  }

  const averageQuizScore =
    quizScores.length > 0
      ? quizScores.reduce((sum, score) => sum + score, 0) / quizScores.length
      : null;

  const overallPercent = Math.round(totalPercentSum / chapters.length);
  const defaultChapter = chapters[0] ?? null;

  return {
    startedCount,
    completedCount,
    averageQuizScore,
    quizCount: quizScores.length,
    overallPercent,
    resumeChapter: latestChapter ?? defaultChapter,
    resumeChapterPercent: latestChapterPct,
    resumeTabLabel: latestChapter
      ? (TAB_LABELS[latestTab] ?? "Beranda")
      : "Beranda",
  };
}

export default function DashboardProgressPanel({
  chapters,
  subjectSlug,
  grade,
  heading = "Aktivitas Belajar Terakhir",
  totalTabsPerChapter = CORE_STAGE_TABS.length,
  variant = "full",
}: DashboardProgressPanelProps) {
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetNotice, setResetNotice] = useState(false);

  useEffect(() => {
    const refresh = () => {
      setSummary(computeSummary(chapters, totalTabsPerChapter));
    };
    const frameId = window.requestAnimationFrame(refresh);
    const unsubscribe = subscribeChapterProgress(refresh);
    return () => {
      window.cancelAnimationFrame(frameId);
      unsubscribe();
    };
  }, [chapters, totalTabsPerChapter]);

  useEffect(() => {
    if (!confirmReset) return;
    const timer = window.setTimeout(() => setConfirmReset(false), 5000);
    return () => window.clearTimeout(timer);
  }, [confirmReset]);

  useEffect(() => {
    if (!resetNotice) return;
    const timer = window.setTimeout(() => setResetNotice(false), 3000);
    return () => window.clearTimeout(timer);
  }, [resetNotice]);

  const activeSummary: ProgressSummary = summary ?? {
    startedCount: 0,
    completedCount: 0,
    averageQuizScore: null,
    quizCount: 0,
    overallPercent: 0,
    resumeChapter: chapters[0] ?? null,
    resumeChapterPercent: 0,
    resumeTabLabel: "Beranda",
  };

  const hasAnyProgress =
    activeSummary.startedCount > 0 || activeSummary.quizCount > 0;

  const resumeHref = activeSummary.resumeChapter
    ? `/modul/${activeSummary.resumeChapter.subjectSlug}/${activeSummary.resumeChapter.grade}/${activeSummary.resumeChapter.id}`
    : "/#katalog";

  function handleResetClick() {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }

    const groups = new Map<
      string,
      { subject: string; grade: string; ids: string[] }
    >();
    for (const ch of chapters) {
      const k = `${ch.subjectSlug}::${ch.grade}`;
      const existing = groups.get(k);
      if (existing) {
        existing.ids.push(ch.id);
      } else {
        groups.set(k, { subject: ch.subjectSlug, grade: ch.grade, ids: [ch.id] });
      }
    }

    if (groups.size > 0) {
      for (const entry of groups.values()) {
        clearSubjectProgress(entry.subject, entry.grade, entry.ids);
      }
    } else if (subjectSlug && grade) {
      clearSubjectProgress(subjectSlug, grade, []);
    }

    setConfirmReset(false);
    setResetNotice(true);
    setSummary(computeSummary(chapters, totalTabsPerChapter));
  }

  /* Varian strip ringkas & netral untuk beranda `/` */
  if (variant === "strip") {
    return (
      <section
        aria-labelledby="activity-strip-heading"
        className="no-print max-w-7xl mx-auto px-4 sm:px-6"
      >
        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-[0_4px_24px_-8px_rgba(15,23,42,0.08)]">
          {!hasAnyProgress ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                <span className="w-11 h-11 rounded-2xl bg-slate-100 border border-slate-200 text-[#0F766E] flex items-center justify-center shrink-0">
                  <BookOpenIcon className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <h2
                    id="activity-strip-heading"
                    className="text-sm sm:text-base font-extrabold text-[#071627]"
                  >
                    {heading}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#64748b] mt-0.5 leading-relaxed">
                    Belum ada aktivitas tersimpan di perangkat ini. Pilih salah
                    satu mata pelajaran yang tersedia di katalog untuk mulai
                    belajar.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {resetNotice ? (
                  <span
                    role="status"
                    className="text-xs font-semibold text-[#047857] bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full"
                  >
                    Direset
                  </span>
                ) : null}
                <Link
                  href="/#katalog"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#071627] hover:bg-[#0B253A] text-white text-xs sm:text-sm font-bold transition-colors whitespace-nowrap"
                >
                  <span>Buka Katalog Mapel</span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <span className="w-11 h-11 rounded-2xl bg-teal-50 border border-teal-200 text-[#0F766E] flex items-center justify-center shrink-0">
                  <CheckCircleIcon className="w-5 h-5" />
                </span>
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      id="activity-strip-heading"
                      className="text-xs font-bold uppercase tracking-wider text-[#0F766E]"
                    >
                      {heading}
                    </h2>
                    {activeSummary.resumeChapter?.subjectName ? (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-[#071627]">
                        {activeSummary.resumeChapter.subjectName}
                      </span>
                    ) : null}
                    <span className="text-[11px] text-[#64748b]">
                      Tahap: {activeSummary.resumeTabLabel}
                    </span>
                  </div>

                  <p className="text-sm sm:text-base font-extrabold text-[#071627] truncate">
                    {activeSummary.resumeChapter
                      ? `Bab ${activeSummary.resumeChapter.order}: ${activeSummary.resumeChapter.title}`
                      : "Lanjutkan belajar"}
                  </p>

                  <div className="flex items-center gap-3 max-w-md">
                    <div
                      role="progressbar"
                      aria-valuenow={activeSummary.resumeChapterPercent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`Progres aktivitas terakhir ${activeSummary.resumeChapterPercent} persen`}
                      className="h-2 flex-1 rounded-full bg-slate-100 overflow-hidden"
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#0F766E] to-[#D99B26] transition-all duration-300"
                        style={{
                          width: `${activeSummary.resumeChapterPercent}%`,
                        }}
                      />
                    </div>
                    <span className="text-xs font-bold text-[#0F766E] tabular-nums shrink-0">
                      {activeSummary.resumeChapterPercent}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  href={resumeHref}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:brightness-110 text-white text-xs sm:text-sm font-bold transition-all shadow-xs"
                >
                  <span>Lanjutkan</span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </Link>

                {confirmReset ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleResetClick}
                      className="text-xs font-bold px-3 py-2 rounded-xl bg-[#dc2626] hover:bg-red-700 text-white transition-colors"
                    >
                      Yakin reset?
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="text-xs font-semibold px-2.5 py-2 rounded-xl border border-slate-200 text-[#64748b] hover:bg-slate-50 transition-colors"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleResetClick}
                    className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 text-[#64748b] hover:text-[#dc2626] hover:border-red-200 hover:bg-red-50/60 transition-colors"
                  >
                    <RotateCcwIcon className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  /* Varian penuh 4 kartu untuk halaman mata pelajaran */
  return (
    <section
      aria-labelledby="progress-panel-heading"
      className="no-print rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-[0_4px_24px_-8px_rgba(15,23,42,0.08)] space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
            Ringkasan Lokal Perangkat
          </p>
          <h2
            id="progress-panel-heading"
            className="text-lg sm:text-xl font-extrabold text-[#071627] mt-0.5"
          >
            {heading}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {resetNotice ? (
            <span
              role="status"
              className="text-xs font-semibold text-[#047857] bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full"
            >
              Progres direset
            </span>
          ) : null}

          {confirmReset ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleResetClick}
                className="text-xs font-bold px-3 py-1.5 rounded-lg bg-[#dc2626] hover:bg-red-700 text-white transition-colors"
              >
                Yakin reset?
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 text-[#64748b] hover:text-[#071627] hover:bg-slate-50 transition-colors"
              >
                Batal
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={!hasAnyProgress}
              onClick={handleResetClick}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 text-[#64748b] hover:text-[#dc2626] hover:border-red-200 hover:bg-red-50/60 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
            >
              Reset Progres
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <article className="h-full flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#f4f7fa] p-4">
          <span className="text-xs font-semibold text-[#64748b]">
            Bab Dipelajari
          </span>
          <div className="mt-3">
            <p className="text-2xl font-extrabold text-[#071627] tabular-nums">
              {activeSummary.startedCount}{" "}
              <span className="text-base font-semibold text-[#64748b]">
                / {chapters.length}
              </span>
            </p>
            <p className="text-xs text-[#64748b] mt-1">
              {activeSummary.completedCount > 0
                ? `${activeSummary.completedCount} bab selesai seluruh tahap`
                : activeSummary.startedCount > 0
                  ? "Lanjutkan tahap hingga selesai"
                  : "Belum ada bab yang dibuka"}
            </p>
          </div>
        </article>

        <article className="h-full flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#f4f7fa] p-4">
          <span className="text-xs font-semibold text-[#64748b]">
            Rata-Rata Skor Kuis Terbaik
          </span>
          <div className="mt-3">
            <p className="text-2xl font-extrabold text-[#071627] tabular-nums">
              {activeSummary.averageQuizScore !== null
                ? formatNumberID(activeSummary.averageQuizScore, {
                    minDecimals: 0,
                    maxDecimals: 1,
                  })
                : "—"}
            </p>
            <p className="text-xs text-[#64748b] mt-1">
              {activeSummary.quizCount > 0
                ? `Dari ${activeSummary.quizCount} bab sudah dikerjakan`
                : "Kerjakan kuis di tahap evaluasi"}
            </p>
          </div>
        </article>

        <article className="h-full flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#f4f7fa] p-4">
          <span className="text-xs font-semibold text-[#64748b]">
            Progres Keseluruhan
          </span>
          <div className="mt-3">
            <p className="text-2xl font-extrabold text-[#071627] tabular-nums">
              {activeSummary.overallPercent}%
            </p>
            <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0F766E] to-[#D99B26] transition-all duration-300"
                style={{ width: `${activeSummary.overallPercent}%` }}
              />
            </div>
          </div>
        </article>

        <div className="h-full flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#071627] to-[#0F766E] text-white p-4 shadow-xs">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              {hasAnyProgress ? "Terakhir Dibuka" : "Mulai Dari Sini"}
            </p>
            <p className="text-sm font-bold text-white mt-1 line-clamp-2 leading-snug">
              {activeSummary.resumeChapter
                ? `Bab ${activeSummary.resumeChapter.order}: ${activeSummary.resumeChapter.title}`
                : "Pilih Bab"}
            </p>
            <p className="text-[11px] text-teal-100 mt-0.5 truncate">
              {hasAnyProgress
                ? `Tahap: ${activeSummary.resumeTabLabel}`
                : "Siap dipelajari"}
            </p>
          </div>
          <Link
            href={resumeHref}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-teal-50 text-[#071627] text-xs sm:text-sm font-bold transition-colors shadow-xs"
          >
            <span>Lanjutkan Belajar</span>
            <ArrowRightIcon className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
