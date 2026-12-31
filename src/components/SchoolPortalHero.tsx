"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { ProgressChapterItem } from "@/components/DashboardProgressPanel";
import {
  clearSubjectProgress,
  readChapterProgress,
  subscribeChapterProgress,
} from "@/lib/safeStorage";

interface SchoolPortalHeroProps {
  progressChapters?: ProgressChapterItem[];
  totalTabsPerChapter?: number;
}

interface ActiveResumeState {
  subjectName: string;
  percent: number;
  href: string;
}

function findLatestProgress(
  chapters: ProgressChapterItem[],
  totalTabsPerChapter: number
): ActiveResumeState | null {
  if (chapters.length === 0) return null;

  let latestTime = -1;
  let latestChapter: ProgressChapterItem | null = null;
  let latestPercent = 0;

  for (const chapter of chapters) {
    const progress = readChapterProgress(
      chapter.subjectSlug,
      chapter.grade,
      chapter.id
    );
    const uniqueTabs = Array.from(new Set(progress.visitedTabs));
    const hasAny =
      uniqueTabs.length > 1 ||
      progress.hypothesis.trim().length > 0 ||
      progress.commitment.trim().length > 0 ||
      progress.bestQuizScore !== null ||
      Boolean(progress.updatedAt);

    if (!hasAny) continue;

    const pct = Math.min(
      100,
      Math.round((Math.max(1, uniqueTabs.length) / totalTabsPerChapter) * 100)
    );
    const parsedTime = progress.updatedAt ? Date.parse(progress.updatedAt) : 0;
    const safeTime = Number.isNaN(parsedTime) ? 0 : parsedTime;

    if (safeTime >= latestTime) {
      latestTime = safeTime;
      latestChapter = chapter;
      latestPercent = pct;
    }
  }

  if (!latestChapter) return null;

  return {
    subjectName: latestChapter.subjectName ?? latestChapter.subjectSlug,
    percent: latestPercent,
    href: `/modul/${latestChapter.subjectSlug}/${latestChapter.grade}/${latestChapter.id}`,
  };
}

export default function SchoolPortalHero({
  progressChapters = [],
  totalTabsPerChapter = 5,
}: SchoolPortalHeroProps) {
  const [resume, setResume] = useState<ActiveResumeState | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const refresh = () => {
      setResume(findLatestProgress(progressChapters, totalTabsPerChapter));
    };
    const frameId = window.requestAnimationFrame(refresh);
    const unsubscribe = subscribeChapterProgress(refresh);
    return () => {
      window.cancelAnimationFrame(frameId);
      unsubscribe();
    };
  }, [progressChapters, totalTabsPerChapter]);

  useEffect(() => {
    if (!confirmReset) return;
    const timer = window.setTimeout(() => setConfirmReset(false), 5000);
    return () => window.clearTimeout(timer);
  }, [confirmReset]);

  function handleReset() {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }

    const groups = new Map<
      string,
      { subject: string; grade: string; ids: string[] }
    >();
    for (const ch of progressChapters) {
      const key = `${ch.subjectSlug}::${ch.grade}`;
      const existing = groups.get(key);
      if (existing) {
        existing.ids.push(ch.id);
      } else {
        groups.set(key, {
          subject: ch.subjectSlug,
          grade: ch.grade,
          ids: [ch.id],
        });
      }
    }

    for (const entry of groups.values()) {
      clearSubjectProgress(entry.subject, entry.grade, entry.ids);
    }

    setConfirmReset(false);
    setResume(null);
  }

  return (
    <section className="relative w-full min-h-[440px] md:min-h-[520px] flex items-center overflow-hidden bg-[#081D36]">
      <Image
        src="/media/hero-smam18.webp"
        alt="Gedung SMA Muhammadiyah 18 Jakarta saat senja"
        fill
        priority
        sizes="100vw"
        className="object-cover object-[72%_center]"
      />

      {/* Scrim overlay desktop */}
      <div
        aria-hidden="true"
        className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#071B33]/94 via-[#0A2544]/78 to-[#0A2544]/22"
      />
      {/* Scrim overlay mobile */}
      <div
        aria-hidden="true"
        className="md:hidden absolute inset-0 bg-[#071B33]/72"
      />
      {/* Bottom scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#071B33]/40 via-transparent to-transparent"
      />

      <div className="max-w-6xl mx-auto px-5 sm:px-8 w-full relative z-10 py-16 md:py-20">
        <div className="max-w-xl animate-fade-up">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#D8B665] font-medium">
            SMA Muhammadiyah 18 Jakarta &middot; School of Champion
          </p>

          <h1 className="font-serif text-4xl sm:text-5xl md:text-[52px] leading-[1.08] tracking-tight text-white mt-4 font-normal">
            Perpustakaan E-Modul Sekolah.
          </h1>

          <p className="text-base sm:text-lg text-slate-200/90 mt-4 leading-relaxed">
            Satu ruang belajar tenang untuk seluruh mata pelajaran Kelas X, XI,
            dan XII.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/#katalog"
              className="inline-flex items-center justify-center bg-[#B8933F] hover:bg-[#A68232] text-[#071B33] font-semibold rounded-full px-6 py-3 text-sm transition-colors"
            >
              Jelajahi Mapel
            </Link>
            <Link
              href="/panduan-guru"
              className="text-sm font-medium text-white/90 hover:text-[#D8B665] transition-colors"
            >
              Panduan Guru &rarr;
            </Link>
          </div>

          {resume ? (
            <div className="mt-6 inline-flex flex-wrap items-center gap-2.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 text-xs text-white/90 max-w-full">
              <Link
                href={resume.href}
                className="hover:text-[#D8B665] transition-colors truncate"
              >
                Lanjutkan: {resume.subjectName} &middot; {resume.percent}% &rarr;
              </Link>
              <span aria-hidden="true" className="text-white/30">
                |
              </span>
              {confirmReset ? (
                <span className="inline-flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-[11px] font-semibold text-[#D8B665] hover:underline"
                  >
                    Yakin?
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="text-[11px] text-white/70 hover:text-white"
                  >
                    Batal
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-[11px] text-white/65 hover:text-white transition-colors shrink-0"
                >
                  Reset
                </button>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
