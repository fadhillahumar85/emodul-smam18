"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatNumberID } from "@/lib/format";
import {
  clearSubjectProgress,
  readChapterProgress,
  subscribeChapterProgress,
} from "@/lib/safeStorage";

export interface ProgressChapterItem {
  id: string;
  subjectSlug: string;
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
}

interface ProgressSummary {
  startedCount: number;
  completedCount: number;
  averageQuizScore: number | null;
  quizCount: number;
  overallPercent: number;
  resumeChapter: ProgressChapterItem | null;
  resumeTabLabel: string;
}

const TAB_LABELS: Record<string, string> = {
  beranda: "Beranda",
  fenomena: "1. Fenomena",
  lab: "2. Lab",
  konsep: "3. Konsep",
  evaluasi: "4. Aksi & Kuis",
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
      resumeTabLabel: "Beranda",
    };
  }

  let startedCount = 0;
  let completedCount = 0;
  let totalPercentSum = 0;
  const quizScores: number[] = [];

  let latestTimestamp = -1;
  let latestChapter: ProgressChapterItem | null = null;
  let latestTab = "beranda";

  for (const chapter of chapters) {
    const progress = readChapterProgress(
      chapter.subjectSlug,
      chapter.grade,
      chapter.id
    );
    const uniqueTabs = Array.from(new Set(progress.visitedTabs));
    const hasStarted =
      uniqueTabs.length > 1 ||
      progress.hypothesis.trim().length > 0 ||
      progress.commitment.trim().length > 0 ||
      progress.bestQuizScore !== null ||
      Boolean(progress.updatedAt);

    if (hasStarted) {
      startedCount += 1;
      const pct = Math.min(
        100,
        Math.round((Math.max(1, uniqueTabs.length) / totalTabsPerChapter) * 100)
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
  const defaultChapter =
    chapters.find((c) => c.id === "pengukuran") ?? chapters[0];

  return {
    startedCount,
    completedCount,
    averageQuizScore,
    quizCount: quizScores.length,
    overallPercent,
    resumeChapter: latestChapter ?? defaultChapter,
    resumeTabLabel: latestChapter
      ? (TAB_LABELS[latestTab] ?? "Beranda")
      : "Bab 1 · Pengukuran",
  };
}

export default function DashboardProgressPanel({
  chapters,
  subjectSlug = "fisika",
  grade = "kelas-10",
  heading = "Progres Belajar Anda",
  totalTabsPerChapter = 5,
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

  const fallbackChapter =
    chapters.find((c) => c.id === "pengukuran") ?? chapters[0] ?? null;
  const activeSummary: ProgressSummary = summary ?? {
    startedCount: 0,
    completedCount: 0,
    averageQuizScore: null,
    quizCount: 0,
    overallPercent: 0,
    resumeChapter: fallbackChapter,
    resumeTabLabel: "Bab 1 · Pengukuran",
  };

  const resumeHref = activeSummary.resumeChapter
    ? `/modul/${activeSummary.resumeChapter.subjectSlug}/${activeSummary.resumeChapter.grade}/${activeSummary.resumeChapter.id}`
    : `/modul/${subjectSlug}/${grade}/pengukuran`;

  const hasAnyProgress =
    activeSummary.startedCount > 0 || activeSummary.quizCount > 0;

  function handleResetClick() {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    const chapterIds = chapters.map((c) => c.id);
    clearSubjectProgress(subjectSlug, grade, chapterIds);
    setConfirmReset(false);
    setResetNotice(true);
    setSummary(computeSummary(chapters, totalTabsPerChapter));
  }

  return (
    <section
      aria-labelledby="progress-panel-heading"
      className="no-print rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#0e7490]">
            Ringkasan Lokal Perangkat
          </p>
          <h2
            id="progress-panel-heading"
            className="text-lg sm:text-xl font-bold text-[#0f2942] mt-0.5"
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
                className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 text-[#64748b] hover:text-[#0f2942] hover:bg-slate-50 transition-colors"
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
        {/* Kartu 1: Bab Dipelajari */}
        <article className="h-full flex flex-col justify-between rounded-xl border border-slate-200 bg-[#f8fafc] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#64748b]">
              Bab Dipelajari
            </span>
            <span className="w-7 h-7 rounded-lg bg-cyan-50 text-[#0e7490] flex items-center justify-center shrink-0">
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
              </svg>
            </span>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-extrabold text-[#0f2942] tabular-nums">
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

        {/* Kartu 2: Rata-Rata Skor Kuis Terbaik */}
        <article className="h-full flex flex-col justify-between rounded-xl border border-slate-200 bg-[#f8fafc] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#64748b]">
              Rata-Rata Skor Kuis Terbaik
            </span>
            <span className="w-7 h-7 rounded-lg bg-emerald-50 text-[#047857] flex items-center justify-center shrink-0">
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </span>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-extrabold text-[#0f2942] tabular-nums">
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
                : "Kerjakan kuis di tab Aksi & Kuis"}
            </p>
          </div>
        </article>

        {/* Kartu 3: Progres Keseluruhan (%) */}
        <article className="h-full flex flex-col justify-between rounded-xl border border-slate-200 bg-[#f8fafc] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#64748b]">
              Progres Keseluruhan
            </span>
            <span className="w-7 h-7 rounded-lg bg-amber-50 text-[#d97706] flex items-center justify-center shrink-0">
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 3v18h18" />
                <path d="m19 9-5 5-4-4-3 3" />
              </svg>
            </span>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-extrabold text-[#0f2942] tabular-nums">
              {activeSummary.overallPercent}%
            </p>
            <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0e7490] to-[#047857] transition-all duration-300"
                style={{ width: `${activeSummary.overallPercent}%` }}
              />
            </div>
          </div>
        </article>

        {/* Kartu 4: Tombol Utama Lanjutkan Belajar */}
        <div className="h-full flex flex-col justify-between rounded-xl bg-gradient-to-br from-[#0f2942] to-[#0e7490] text-white p-4 shadow-xs">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-200">
              {hasAnyProgress ? "Terakhir Dibuka" : "Mulai Dari Sini"}
            </p>
            <p className="text-sm font-bold text-white mt-1 line-clamp-2 leading-snug">
              {activeSummary.resumeChapter
                ? `Bab ${activeSummary.resumeChapter.order}: ${activeSummary.resumeChapter.title}`
                : "Bab 1: Pengukuran"}
            </p>
            <p className="text-[11px] text-cyan-100 mt-0.5 truncate">
              {hasAnyProgress
                ? `Tab: ${activeSummary.resumeTabLabel}`
                : "Semester Ganjil · Fase E"}
            </p>
          </div>
          <Link
            href={resumeHref}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-cyan-50 text-[#0f2942] text-xs sm:text-sm font-bold transition-colors shadow-xs"
          >
            <span>Lanjutkan Belajar &rarr;</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
