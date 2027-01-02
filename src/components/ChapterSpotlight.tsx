"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import ModuleProgressBadge from "@/components/ModuleProgressBadge";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  PrinterIcon,
  SearchIcon,
  SlidersIcon,
  XIcon,
} from "@/components/PortalIcons";
import {
  CORE_STAGE_TABS,
  countCoreStagesCompleted,
  readChapterProgress,
  subscribeChapterProgress,
} from "@/lib/safeStorage";

export interface SpotlightChapterItem {
  id: string;
  subjectSlug: string;
  grade: string;
  semester: 1 | 2;
  order: number;
  title: string;
  subtitle: string;
  coverImage?: string;
  ayatRef: string;
  objectivesCount: number;
  phenomenaCount: number;
  quizCount: number;
  pgCount?: number;
  essayCount?: number;
  searchText: string;
}

type GradeSwitch = "kelas-10" | "kelas-11" | "kelas-12";

const GRADE_ROADMAPS: Record<
  Exclude<GradeSwitch, "kelas-10">,
  {
    title: string;
    phase: string;
    semester1: string[];
    semester2: string[];
  }
> = {
  "kelas-11": {
    title: "Roadmap Fisika Kelas XI",
    phase: "Fase F",
    semester1: ["Vektor", "Kinematika", "Dinamika"],
    semester2: ["Usaha & Energi", "Fluida"],
  },
  "kelas-12": {
    title: "Roadmap Fisika Kelas XII",
    phase: "Fase F Lanjutan",
    semester1: ["Elektrostatis", "Listrik DC", "Kemagnetan"],
    semester2: ["Listrik AC", "Gelombang Elektromagnetik"],
  },
};

function ChapterCardCTA({
  chapter,
  totalTabs = CORE_STAGE_TABS.length,
}: {
  chapter: SpotlightChapterItem;
  totalTabs?: number;
}) {
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    const check = () => {
      const p = readChapterProgress(
        chapter.subjectSlug,
        chapter.grade,
        chapter.id
      );
      const completed = countCoreStagesCompleted(p.visitedTabs);
      setHasStarted(
        completed > 0 ||
          p.hypothesis.trim().length > 0 ||
          p.commitment.trim().length > 0 ||
          p.bestQuizScore !== null ||
          Boolean(p.updatedAt) ||
          completed >= totalTabs
      );
    };
    const frameId = window.requestAnimationFrame(check);
    const unsubscribe = subscribeChapterProgress(check);
    return () => {
      window.cancelAnimationFrame(frameId);
      unsubscribe();
    };
  }, [chapter.subjectSlug, chapter.grade, chapter.id, totalTabs]);

  const href = `/modul/${chapter.subjectSlug}/${chapter.grade}/${chapter.id}`;
  return (
    <Link
      href={href}
      className="group/btn inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:brightness-110 text-white text-sm font-bold transition-all shadow-xs"
    >
      <span>{hasStarted ? "Lanjutkan" : "Mulai Bab"}</span>
      <ArrowRightIcon className="w-4 h-4 transition-transform group-hover/btn:translate-x-0.5" />
    </Link>
  );
}

function SpotlightCard({
  chapter,
  imageSizes,
}: {
  chapter: SpotlightChapterItem;
  imageSizes: string;
}) {
  const href = `/modul/${chapter.subjectSlug}/${chapter.grade}/${chapter.id}`;
  return (
    <article className="group h-full flex flex-col rounded-3xl border border-slate-200/80 bg-white overflow-hidden shadow-[0_4px_24px_-8px_rgba(15,23,42,0.08)] hover:shadow-xl hover:-translate-y-1 hover:border-[#0D9488]/45 transition-all duration-300">
      <Link
        href={href}
        className="block relative aspect-[16/10] w-full overflow-hidden bg-[#071627] shrink-0"
      >
        {chapter.coverImage ? (
          <Image
            src={chapter.coverImage}
            alt={chapter.title}
            fill
            sizes={imageSizes}
            className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#071627] to-[#0F766E]" />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#071627]/85 via-[#071627]/15 to-[#071627]/25"
        />
        <span className="absolute top-3.5 left-3.5 inline-flex items-center px-3 py-1 rounded-full backdrop-blur-md bg-[#071627]/65 border border-white/20 text-[11px] font-bold text-white">
          Semester {chapter.semester === 1 ? "Ganjil" : "Genap"}
        </span>
        <span className="absolute top-3.5 right-3.5 inline-flex items-center px-2.5 py-1 rounded-full backdrop-blur-md bg-[#0F766E]/85 border border-white/15 text-[11px] font-bold text-white">
          Bab {chapter.order}
        </span>
        <span className="absolute bottom-3 left-3.5 inline-flex items-center px-2.5 py-0.5 rounded-full backdrop-blur-md bg-[#071627]/60 border border-white/20 text-[11px] font-semibold text-amber-200">
          {chapter.ayatRef}
        </span>
      </Link>

      <div className="p-5 sm:p-6 flex-1 flex flex-col gap-4">
        <div className="space-y-2 min-w-0">
          <h3 className="text-lg sm:text-[1.15rem] font-extrabold text-[#071627] leading-snug group-hover:text-[#0F766E] transition-colors">
            <Link href={href} className="focus:outline-none hover:underline">
              {chapter.title}
            </Link>
          </h3>
          <p className="text-sm text-[#475569] leading-relaxed">
            {chapter.subtitle}
          </p>
        </div>

        {/* 3 Micro-chip Fitur */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-[#0F766E] border border-teal-200/80">
            <SlidersIcon className="w-3 h-3" />
            <span>Virtual Lab</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200/80">
            <CheckCircleIcon className="w-3 h-3" />
            <span>
              {chapter.essayCount
                ? `${chapter.quizCount} Soal (${chapter.pgCount ?? chapter.quizCount - chapter.essayCount} PG + ${chapter.essayCount} Esai)`
                : `${chapter.quizCount} Soal Kuis`}
            </span>
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-sky-50 text-[#0284C7] border border-sky-200/80">
            <PrinterIcon className="w-3 h-3" />
            <span>LKPD Cetak</span>
          </span>
        </div>

        {/* Progress Bar & CTA rata bawah */}
        <div className="mt-auto pt-3 border-t border-slate-100 space-y-3">
          <ModuleProgressBadge
            subjectSlug={chapter.subjectSlug}
            grade={chapter.grade}
            chapterId={chapter.id}
            variant="card"
          />
          <ChapterCardCTA chapter={chapter} />
        </div>
      </div>
    </article>
  );
}

export function ChapterSpotlight({
  chapters,
}: {
  chapters: SpotlightChapterItem[];
}) {
  const [grade, setGrade] = useState<GradeSwitch>("kelas-10");

  return (
    <section
      id="modul-aktif"
      aria-labelledby="spotlight-heading"
      className="scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-7"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0F766E] inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-soft shrink-0" />
            <span>Proyek Perdana &bull; Sudah Bisa Digunakan</span>
          </p>
          <h2
            id="spotlight-heading"
            className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#071627]"
          >
            Modul Unggulan Tersedia: Fisika Kelas X (Fase E)
          </h2>
        </div>

        {/* Pill Switcher Tingkat Kelas */}
        <div
          role="tablist"
          aria-label="Pilih tingkat kelas Fisika"
          className="inline-flex items-center gap-1 p-1 rounded-2xl bg-white border border-slate-200 shadow-xs overflow-x-auto no-scrollbar max-w-full shrink-0"
        >
          {(
            [
              {
                key: "kelas-10",
                label: `Kelas X (${chapters.length} Bab Aktif)`,
              },
              { key: "kelas-11", label: "Kelas XI (Roadmap)" },
              { key: "kelas-12", label: "Kelas XII (Roadmap)" },
            ] as const
          ).map((tab) => {
            const active = grade === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setGrade(tab.key)}
                className={`px-3 sm:px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                  active
                    ? "bg-[#071627] text-white shadow-xs"
                    : "text-[#475569] hover:text-[#071627] hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {grade === "kelas-10" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {chapters.map((chapter) => (
            <SpotlightCard
              key={chapter.id}
              chapter={chapter}
              imageSizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold uppercase tracking-wider">
                  Dalam Penyusunan
                </span>
                <span className="text-xs font-semibold text-[#64748b]">
                  {GRADE_ROADMAPS[grade].phase}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#071627]">
                {GRADE_ROADMAPS[grade].title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setGrade("kelas-10")}
              className="self-start sm:self-auto px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D9488] text-white text-xs sm:text-sm font-bold transition-colors"
            >
              Kembali ke Kelas X
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-[#f4f7fa] p-5 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                Semester 1 (Ganjil)
              </p>
              <ul className="space-y-2.5">
                {GRADE_ROADMAPS[grade].semester1.map((topic, idx) => (
                  <li
                    key={topic}
                    className="flex items-center justify-between gap-2 rounded-xl bg-white border border-slate-200/80 px-3.5 py-2.5 text-sm font-semibold text-[#0f172a]"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono text-xs font-bold text-[#64748b]">
                        0{idx + 1}
                      </span>
                      <span className="truncate">{topic}</span>
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-[#64748b] shrink-0">
                      Draf
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#f4f7fa] p-5 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
                Semester 2 (Genap)
              </p>
              <ul className="space-y-2.5">
                {GRADE_ROADMAPS[grade].semester2.map((topic, idx) => (
                  <li
                    key={topic}
                    className="flex items-center justify-between gap-2 rounded-xl bg-white border border-slate-200/80 px-3.5 py-2.5 text-sm font-semibold text-[#0f172a]"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono text-xs font-bold text-[#64748b]">
                        0{GRADE_ROADMAPS[grade].semester1.length + idx + 1}
                      </span>
                      <span className="truncate">{topic}</span>
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-[#64748b] shrink-0">
                      Draf
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/** Browser bab untuk halaman /modul/[subject]/[grade] dengan pencarian & filter semester. */
export function SubjectChapterBrowser({
  chapters,
}: {
  chapters: SpotlightChapterItem[];
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [semesterFilter, setSemesterFilter] = useState<"all" | 1 | 2>("all");

  const sem1Count = useMemo(
    () => chapters.filter((c) => c.semester === 1).length,
    [chapters]
  );
  const sem2Count = useMemo(
    () => chapters.filter((c) => c.semester === 2).length,
    [chapters]
  );

  const filtered = useMemo(() => {
    const tokens = searchQuery
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    return chapters.filter((ch) => {
      if (semesterFilter !== "all" && ch.semester !== semesterFilter) {
        return false;
      }
      if (tokens.length === 0) return true;
      return tokens.every((t) => ch.searchText.includes(t));
    });
  }, [chapters, searchQuery, semesterFilter]);

  const hasFilter = searchQuery.trim().length > 0 || semesterFilter !== "all";

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 min-w-0">
          <label htmlFor="subject-chapter-search" className="sr-only">
            Cari bab pembelajaran
          </label>
          <SearchIcon className="w-4 h-4 text-[#64748b] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="subject-chapter-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari bab, subjudul, konsep, atau tujuan belajar..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 bg-[#f4f7fa] text-sm text-[#0f172a] placeholder:text-[#64748b] focus:outline-none focus:bg-white focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Hapus pencarian"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full text-[#64748b] hover:bg-slate-200 flex items-center justify-center"
            >
              <XIcon className="w-3.5 h-3.5" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {(
            [
              { value: "all", label: `Semua (${chapters.length})` },
              { value: 1, label: `Semester 1 (${sem1Count})` },
              { value: 2, label: `Semester 2 (${sem2Count})` },
            ] as const
          ).map((item) => {
            const active = semesterFilter === item.value;
            return (
              <button
                key={String(item.value)}
                type="button"
                aria-pressed={active}
                onClick={() => setSemesterFilter(item.value)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? "bg-[#0F766E] text-white shadow-xs"
                    : "bg-[#f4f7fa] text-[#334155] border border-slate-200 hover:border-[#0D9488]/50"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center space-y-3">
          <p className="text-base font-bold text-[#071627]">
            Tidak ada bab yang cocok dengan pencarian Anda.
          </p>
          {hasFilter ? (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSemesterFilter("all");
              }}
              className="px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D9488] text-white text-sm font-semibold transition-colors"
            >
              Reset Filter
            </button>
          ) : null}
        </div>
      ) : semesterFilter === "all" ? (
        <div className="space-y-10">
          {[
            {
              label: "Semester Ganjil (1)",
              items: filtered.filter((c) => c.semester === 1),
            },
            {
              label: "Semester Genap (2)",
              items: filtered.filter((c) => c.semester === 2),
            },
          ]
            .filter((g) => g.items.length > 0)
            .map((group) => (
              <div key={group.label} className="space-y-5">
                <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#071627]">
                    {group.label}
                  </h3>
                  <span className="text-xs font-semibold text-[#64748b] bg-white border border-slate-200 px-3 py-1 rounded-full">
                    {group.items.length} bab
                  </span>
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                  {group.items.map((chapter) => (
                    <SpotlightCard
                      key={chapter.id}
                      chapter={chapter}
                      imageSizes="(max-width: 768px) 100vw, 50vw"
                    />
                  ))}
                </div>
              </div>
            ))}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((chapter) => (
            <SpotlightCard
              key={chapter.id}
              chapter={chapter}
              imageSizes="(max-width: 768px) 100vw, 50vw"
            />
          ))}
        </div>
      )}
    </div>
  );
}
