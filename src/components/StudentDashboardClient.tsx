"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ProgressChapterItem } from "@/components/DashboardProgressPanel";
import ModuleCatalog, {
  type CatalogChapterRef,
} from "@/components/ModuleCatalog";
import { ArrowRightIcon } from "@/components/PortalIcons";
import { getGradeLabel, type GradeLevel } from "@/lib/portalSessionCookie";
import {
  readChapterProgress,
  subscribeChapterProgress,
} from "@/lib/safeStorage";
import type { SubjectEntry } from "@/types/emodul";

const LOGOUT_FETCH_TIMEOUT_MS = 5_000;

interface StudentDashboardClientProps {
  studentName: string;
  grade: GradeLevel;
  subjects: SubjectEntry[];
  chaptersBySubject: Record<string, CatalogChapterRef[]>;
  progressChapters: ProgressChapterItem[];
}

function findLatestForGrade(
  chapters: ProgressChapterItem[],
  grade: GradeLevel
): { href: string; label: string } | null {
  const gradeSlug = `kelas-${grade}`;
  let latestTime = -1;
  let latestChapter: ProgressChapterItem | null = null;

  for (const ch of chapters) {
    if (ch.grade !== gradeSlug) continue;
    const p = readChapterProgress(ch.subjectSlug, ch.grade, ch.id);
    const uniqueTabs = Array.from(new Set(p.visitedTabs));
    const hasAny =
      uniqueTabs.length > 1 ||
      p.hypothesis.trim().length > 0 ||
      p.commitment.trim().length > 0 ||
      p.bestQuizScore !== null ||
      Boolean(p.updatedAt);

    if (!hasAny) continue;
    const parsedTime = p.updatedAt ? Date.parse(p.updatedAt) : 0;
    const safeTime = Number.isNaN(parsedTime) ? 0 : parsedTime;
    if (safeTime >= latestTime) {
      latestTime = safeTime;
      latestChapter = ch;
    }
  }

  if (!latestChapter) return null;
  return {
    href: `/modul/${latestChapter.subjectSlug}/${latestChapter.grade}/${latestChapter.id}`,
    label: latestChapter.subjectName ?? latestChapter.subjectSlug,
  };
}

export default function StudentDashboardClient({
  studentName,
  grade,
  subjects,
  chaptersBySubject,
  progressChapters,
}: StudentDashboardClientProps) {
  const [loggingOut, setLoggingOut] = useState(false);
  const [resume, setResume] = useState<{ href: string; label: string } | null>(
    null
  );
  const gradeLabel = getGradeLabel(grade);

  useEffect(() => {
    const sync = () => {
      setResume(findLatestForGrade(progressChapters, grade));
    };
    const frameId = window.requestAnimationFrame(sync);
    const unsubscribe = subscribeChapterProgress(sync);
    return () => {
      window.cancelAnimationFrame(frameId);
      unsubscribe();
    };
  }, [progressChapters, grade]);

  async function handleLogout() {
    setLoggingOut(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      LOGOUT_FETCH_TIMEOUT_MS
    );

    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        signal: controller.signal,
      });
    } catch {
      // Tetap lanjutkan redirect ke halaman login
    } finally {
      clearTimeout(timeoutId);
      setLoggingOut(false);
      window.location.assign("/");
    }
  }

  return (
    <div className="min-h-[100svh] flex flex-col bg-slate-50/70">
      {/* Header Minimal Khusus /siswa */}
      <header className="h-16 sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_4px_20px_-14px_rgba(6,24,48,0.16)]">
        <div className="h-[2px] w-full bg-gradient-to-r from-[#0B2545] via-[#0EA5E9] to-[#D4A33A]" />
        <div className="max-w-7xl mx-auto h-[62px] px-4 sm:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="h-9 w-9 rounded-full overflow-hidden shrink-0 ring-2 ring-[#D4A33A]/55 bg-[#061830] flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/media/logo-emodul.webp"
                alt="Logo E-Modul SMAM 18"
                className="h-full w-full object-cover scale-[1.03]"
              />
            </span>
            <div className="min-w-0 leading-none">
              <p className="text-[15px] font-extrabold tracking-tight text-[#0B2545] truncate">
                E-MODUL
              </p>
              <p className="text-[9px] font-bold tracking-[0.16em] text-[#B88928] uppercase mt-0.5 truncate">
                SMAM 18
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1.5 text-[11px] sm:text-xs font-bold text-[#0B2545] max-w-[165px] sm:max-w-[260px]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D4A33A] shrink-0" />
              <span className="truncate">
                {gradeLabel} &middot; {studentName}
              </span>
            </span>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="rounded-full bg-[#0B2545] hover:bg-[#123A6B] text-white text-xs font-semibold px-3.5 sm:px-4 py-1.5 sm:py-2 transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              {loggingOut ? "..." : "Keluar"}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-8 pb-12">
        {/* Strip Sapaan Ringkas */}
        <div className="bg-gradient-to-r from-[#061830] via-[#0B2545] to-[#0E3A5F] text-white rounded-2xl p-5 sm:p-6 mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_14px_34px_-16px_rgba(4,17,34,0.45)] relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_92%_18%,rgba(14,165,233,0.22),transparent_48%),radial-gradient(circle_at_12%_90%,rgba(212,163,58,0.18),transparent_45%)]"
          />
          <div className="relative z-10 min-w-0">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight truncate">
              Selamat belajar, {studentName}
            </h1>
            <p className="text-xs sm:text-sm text-slate-200/90 mt-1">
              Daftar mata pelajaran {gradeLabel} &middot; SMA Muhammadiyah 18
              Jakarta
            </p>
          </div>

          {resume ? (
            <Link
              href={resume.href}
              className="relative z-10 self-start sm:self-auto inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E0B14A] to-[#C8942A] hover:from-[#F0C04A] hover:to-[#D4A33A] text-[#041122] font-extrabold text-xs sm:text-sm px-5 py-2.5 shadow-md transition-all shrink-0 whitespace-nowrap"
            >
              <span>Lanjutkan Belajar</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </Link>
          ) : null}
        </div>

        {/* Katalog 12 Mapel Terkunci ke Kelas Siswa */}
        <ModuleCatalog
          subjects={subjects}
          chaptersBySubject={chaptersBySubject}
          selectedGrade={grade}
          viewerRole="student"
          compact
        />
      </main>

      <footer className="border-t border-slate-200/80 bg-white py-4 text-center text-[11px] text-slate-500">
        &copy; 2026 SMA Muhammadiyah 18 Jakarta &middot; E-Modul Digital
      </footer>
    </div>
  );
}
