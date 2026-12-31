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

const HERO_STATS = [
  { value: "12", label: "Mata Pelajaran" },
  { value: "4 Rumpun", label: "MIPA, Bahasa, IPS, PAI" },
  { value: "X – XII", label: "Fase E & Fase F" },
  { value: "Ringan", label: "Optimal HP & Laptop" },
];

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
    <section className="relative w-full min-h-[calc(100svh-64px)] max-h-[760px] flex flex-col justify-between overflow-hidden bg-[#041122]">
      <Image
        src="/media/hero-smam18.webp"
        alt="Gedung SMA Muhammadiyah 18 Jakarta"
        fill
        priority
        sizes="100vw"
        className="object-cover object-[76%_center]"
      />

      {/* Scrim overlay desktop */}
      <div
        aria-hidden="true"
        className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#041122]/95 via-[#07203F]/74 to-[#07203F]/14"
      />
      {/* Scrim overlay mobile */}
      <div
        aria-hidden="true"
        className="md:hidden absolute inset-0 bg-[#041122]/78"
      />
      {/* Bottom & top subtle fade */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#041122]/80 via-transparent to-[#041122]/20"
      />
      {/* Subtle digital circuit dot grid on left side */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-full md:w-3/5 opacity-[0.06]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(56, 189, 248, 0.9) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
          maskImage: "linear-gradient(to right, black 35%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, black 35%, transparent 100%)",
        }}
      />

      {/* Area Konten Hero */}
      <div className="flex-1 flex items-center w-full relative z-10 py-8 sm:py-10 md:py-12">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 w-full">
          <div className="max-w-2xl animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-[#F0C04A]/35 px-3.5 py-1 text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-[#F5D37A] max-w-full">
              <span className="w-2 h-2 rounded-full bg-[#F0C04A] shrink-0" />
              <span className="leading-snug min-w-0">
                SMA Muhammadiyah 18 Jakarta &middot; School of Champion
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[48px] xl:text-[52px] font-extrabold leading-[1.08] tracking-[-0.025em] text-white mt-4 sm:mt-5">
              Portal Resmi{" "}
              <span className="bg-gradient-to-r from-[#FBE29D] via-[#F0C04A] to-[#D4A33A] bg-clip-text text-transparent">
                E-Modul Digital
              </span>{" "}
              SMAM 18.
            </h1>

            <p className="text-sm sm:text-base text-slate-200/95 mt-3.5 leading-relaxed max-w-xl font-normal">
              Satu platform belajar yang terstruktur, interaktif, dan ringan
              diakses di ponsel maupun laptop untuk seluruh 12 mata pelajaran
              Kelas X, XI, dan XII.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/#katalog"
                className="inline-flex items-center justify-center bg-gradient-to-r from-[#E0B14A] to-[#C8942A] hover:from-[#F0C04A] hover:to-[#D4A33A] text-[#041122] font-extrabold rounded-full px-6 py-2.5 sm:py-3 text-sm shadow-[0_10px_30px_-8px_rgba(212,163,58,0.55)] transition-all hover:-translate-y-0.5"
              >
                Jelajahi 12 Mapel
              </Link>
              <Link
                href="/panduan-guru"
                className="inline-flex items-center justify-center bg-white/10 hover:bg-white/18 backdrop-blur-md border border-white/25 text-white font-semibold rounded-full px-5 py-2.5 sm:py-3 text-sm transition-all"
              >
                Panduan Guru &rarr;
              </Link>
            </div>

            {resume ? (
              <div className="mt-4 inline-flex flex-wrap items-center gap-2.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-4 py-1.5 text-xs text-white/95 max-w-full">
                <Link
                  href={resume.href}
                  className="font-semibold hover:text-[#F5D37A] transition-colors truncate"
                >
                  Lanjutkan: {resume.subjectName} &middot; {resume.percent}%
                  &rarr;
                </Link>
                <span aria-hidden="true" className="text-white/30">
                  |
                </span>
                {confirmReset ? (
                  <span className="inline-flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="text-[11px] font-bold text-[#F5D37A] hover:underline"
                    >
                      Yakin?
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="text-[11px] text-white/75 hover:text-white"
                    >
                      Batal
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-[11px] text-white/70 hover:text-white transition-colors shrink-0"
                  >
                    Reset
                  </button>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Strip Info Bawah Hero */}
      <div className="shrink-0 border-t border-white/15 bg-[#041122]/75 backdrop-blur-lg relative z-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-3.5 grid grid-cols-2 md:grid-cols-4 gap-y-3 gap-x-6 md:divide-x md:divide-white/15">
          {HERO_STATS.map((stat, idx) => (
            <div key={stat.label} className={idx > 0 ? "md:pl-6" : ""}>
              <p className="text-lg sm:text-xl font-extrabold text-[#F5D37A] leading-none tracking-tight">
                {stat.value}
              </p>
              <p className="text-[11px] sm:text-xs text-slate-300 mt-1">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
