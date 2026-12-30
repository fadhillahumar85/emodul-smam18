"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircleIcon,
  SearchIcon,
  SparklesIcon,
  SubjectIcon,
  XIcon,
} from "@/components/PortalIcons";
import {
  readChapterProgress,
  subscribeChapterProgress,
} from "@/lib/safeStorage";
import type { SubjectEntry, SubjectGroup } from "@/types/emodul";

export type GroupFilter = "all" | SubjectGroup;
export type StatusFilter = "all" | "active" | "coming-soon";

export interface CatalogChapterRef {
  id: string;
  subjectSlug: string;
  grade: string;
  searchText?: string;
}

interface ModuleCatalogProps {
  subjects: SubjectEntry[];
  chaptersBySubject: Record<string, CatalogChapterRef[]>;
  groupFilter?: GroupFilter;
  onGroupFilterChange?: (group: GroupFilter) => void;
  totalTabsPerChapter?: number;
}

const GROUP_FILTERS: Array<{ value: GroupFilter; label: string }> = [
  { value: "all", label: "Semua" },
  { value: "mipa", label: "MIPA & Informatika" },
  { value: "bahasa", label: "Bahasa" },
  { value: "ips", label: "IPS" },
  { value: "pai", label: "PAI & Karakter" },
];

const STATUS_FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: "all", label: "Semua Status" },
  { value: "active", label: "Tersedia" },
  { value: "coming-soon", label: "Segera Hadir" },
];

const THEME_CLASSES: Record<
  string,
  { banner: string; pill: string; accentText: string }
> = {
  "teal-cyan": {
    banner: "from-[#072b36] via-[#0f5e64] to-[#0d9488]",
    pill: "bg-teal-50 text-[#0f766e] border-teal-200",
    accentText: "text-[#0f766e]",
  },
  "indigo-blue": {
    banner: "from-[#1e1b4b] via-[#312e81] to-[#2563eb]",
    pill: "bg-indigo-50 text-indigo-700 border-indigo-200",
    accentText: "text-indigo-700",
  },
  "emerald-lime": {
    banner: "from-[#064e3b] via-[#047857] to-[#65a30d]",
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200",
    accentText: "text-emerald-700",
  },
  "green-teal": {
    banner: "from-[#14532d] via-[#15803d] to-[#0f766e]",
    pill: "bg-green-50 text-green-700 border-green-200",
    accentText: "text-green-700",
  },
  "slate-cyan": {
    banner: "from-[#0f172a] via-[#1e293b] to-[#0e7490]",
    pill: "bg-cyan-50 text-cyan-800 border-cyan-200",
    accentText: "text-cyan-800",
  },
  "rose-red": {
    banner: "from-[#4c0519] via-[#9f1239] to-[#e11d48]",
    pill: "bg-rose-50 text-rose-700 border-rose-200",
    accentText: "text-rose-700",
  },
  "sky-indigo": {
    banner: "from-[#0c4a6e] via-[#0369a1] to-[#4f46e5]",
    pill: "bg-sky-50 text-sky-700 border-sky-200",
    accentText: "text-sky-700",
  },
  "amber-gold": {
    banner: "from-[#451a03] via-[#92400e] to-[#d99b26]",
    pill: "bg-amber-50 text-amber-800 border-amber-200",
    accentText: "text-amber-800",
  },
  "orange-stone": {
    banner: "from-[#431407] via-[#9a3412] to-[#78716c]",
    pill: "bg-orange-50 text-orange-800 border-orange-200",
    accentText: "text-orange-800",
  },
  "violet-purple": {
    banner: "from-[#2e1065] via-[#5b21b6] to-[#7c3aed]",
    pill: "bg-violet-50 text-violet-700 border-violet-200",
    accentText: "text-violet-700",
  },
  "cyan-emerald": {
    banner: "from-[#083344] via-[#0e7490] to-[#059669]",
    pill: "bg-teal-50 text-teal-800 border-teal-200",
    accentText: "text-teal-800",
  },
  "emerald-gold": {
    banner: "from-[#064e3b] via-[#0f766e] to-[#b45309]",
    pill: "bg-amber-50 text-emerald-800 border-amber-200",
    accentText: "text-emerald-800",
  },
};

function getTheme(themeKey?: string) {
  return THEME_CLASSES[themeKey ?? "teal-cyan"] ?? THEME_CLASSES["teal-cyan"];
}

function GroupPatternSvg({ group }: { group?: SubjectGroup }) {
  if (group === "bahasa") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 280 120"
        className="absolute inset-0 w-full h-full opacity-[0.18] text-white"
        fill="none"
        stroke="currentColor"
      >
        <path d="M20 90 Q70 50 120 88 T220 84 T290 70" strokeWidth="1.2" />
        <path
          d="M180 28 C165 28 158 40 164 52 C170 48 176 48 178 58 C180 68 166 74 156 68"
          strokeWidth="1.4"
        />
        <path
          d="M214 28 C199 28 192 40 198 52 C204 48 210 48 212 58 C214 68 200 74 190 68"
          strokeWidth="1.4"
        />
        <line
          x1="16"
          y1="30"
          x2="90"
          y2="30"
          strokeWidth="1"
          strokeDasharray="3 5"
        />
        <line x1="16" y1="42" x2="68" y2="42" strokeWidth="1" />
        <circle cx="246" cy="36" r="24" strokeWidth="1" strokeDasharray="4 4" />
      </svg>
    );
  }

  if (group === "ips") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 280 120"
        className="absolute inset-0 w-full h-full opacity-[0.17] text-white"
        fill="none"
        stroke="currentColor"
      >
        <path d="M-10 95 Q60 65 130 85 T290 55" strokeWidth="1.2" />
        <path d="M-10 108 Q70 76 140 96 T290 68" strokeWidth="1" />
        <path
          d="M-10 80 Q50 50 120 70 T290 38"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
        <rect x="200" y="28" width="12" height="58" rx="2" strokeWidth="1.1" />
        <rect x="220" y="42" width="12" height="44" rx="2" strokeWidth="1.1" />
        <rect x="240" y="18" width="12" height="68" rx="2" strokeWidth="1.1" />
      </svg>
    );
  }

  if (group === "pai") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 280 120"
        className="absolute inset-0 w-full h-full opacity-[0.2] text-amber-100"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.1"
      >
        <g transform="translate(215 60)">
          <rect x="-26" y="-26" width="52" height="52" rx="4" />
          <rect
            x="-26"
            y="-26"
            width="52"
            height="52"
            rx="4"
            transform="rotate(45)"
          />
          <circle cx="0" cy="0" r="14" />
        </g>
        <g transform="translate(26 16) scale(0.55)" opacity="0.65">
          <rect x="-26" y="-26" width="52" height="52" rx="4" />
          <rect
            x="-26"
            y="-26"
            width="52"
            height="52"
            rx="4"
            transform="rotate(45)"
          />
        </g>
        <circle cx="135" cy="95" r="28" strokeDasharray="3 5" opacity="0.5" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 280 120"
      className="absolute inset-0 w-full h-full opacity-[0.18] text-white"
      fill="none"
      stroke="currentColor"
    >
      <circle cx="222" cy="56" r="36" strokeWidth="1.1" strokeDasharray="4 4" />
      <ellipse
        cx="222"
        cy="56"
        rx="44"
        ry="15"
        transform="rotate(28 222 56)"
        strokeWidth="1.1"
      />
      <ellipse
        cx="222"
        cy="56"
        rx="44"
        ry="15"
        transform="rotate(-28 222 56)"
        strokeWidth="1.1"
      />
      <circle cx="222" cy="56" r="3" fill="currentColor" stroke="none" />
      <path d="M0 84 C32 54 64 114 96 84 S160 54 192 84" strokeWidth="1.1" />
      <circle cx="48" cy="24" r="2" fill="currentColor" stroke="none" />
      <circle cx="122" cy="36" r="2" fill="currentColor" stroke="none" />
    </svg>
  );
}

const STANDARD_STAGES = [
  "01. Pemantik nyata & pertanyaan kontekstual",
  "02. Eksplorasi interaktif, bedah sumber, atau diskusi data",
  "03. Konsep akurat, pelurusan salah kaprah & media ajar",
  "04. Evaluasi berumpan balik, LKPD cetak, proyek & refleksi",
];

function computeProgressMap(
  subjects: SubjectEntry[],
  chaptersBySubject: Record<string, CatalogChapterRef[]>,
  totalTabsPerChapter: number
): Record<string, { percent: number; started: boolean }> {
  const result: Record<string, { percent: number; started: boolean }> = {};

  for (const subject of subjects) {
    if (subject.status !== "active") continue;
    const refs = chaptersBySubject[subject.slug] ?? [];
    if (refs.length === 0) continue;

    let sumPct = 0;
    let started = false;

    for (const ref of refs) {
      const p = readChapterProgress(ref.subjectSlug, ref.grade, ref.id);
      const uniqueTabs = Array.from(new Set(p.visitedTabs));
      const hasAny =
        uniqueTabs.length > 1 ||
        p.hypothesis.trim().length > 0 ||
        p.commitment.trim().length > 0 ||
        p.bestQuizScore !== null ||
        Boolean(p.updatedAt);

      if (hasAny) {
        started = true;
        sumPct += Math.min(
          100,
          Math.round((Math.max(1, uniqueTabs.length) / totalTabsPerChapter) * 100)
        );
      }
    }

    result[subject.slug] = {
      percent: Math.round(sumPct / refs.length),
      started,
    };
  }

  return result;
}

export default function ModuleCatalog({
  subjects,
  chaptersBySubject,
  groupFilter: controlledGroup,
  onGroupFilterChange,
  totalTabsPerChapter = 5,
}: ModuleCatalogProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [internalGroup, setInternalGroup] = useState<GroupFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedRoadmap, setSelectedRoadmap] = useState<SubjectEntry | null>(
    null
  );
  const [progressMap, setProgressMap] = useState<
    Record<string, { percent: number; started: boolean }>
  >({});

  const groupFilter = controlledGroup ?? internalGroup;
  const setGroupFilter = onGroupFilterChange ?? setInternalGroup;

  useEffect(() => {
    const refresh = () => {
      setProgressMap(
        computeProgressMap(subjects, chaptersBySubject, totalTabsPerChapter)
      );
    };
    const frameId = window.requestAnimationFrame(refresh);
    const unsubscribe = subscribeChapterProgress(refresh);
    return () => {
      window.cancelAnimationFrame(frameId);
      unsubscribe();
    };
  }, [subjects, chaptersBySubject, totalTabsPerChapter]);

  useEffect(() => {
    if (!selectedRoadmap) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedRoadmap(null);
    };
    document.addEventListener("keydown", handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [selectedRoadmap]);

  const filteredSubjects = useMemo(() => {
    const tokens = searchQuery
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    return subjects.filter((subject) => {
      if (groupFilter !== "all" && subject.group !== groupFilter) {
        return false;
      }
      if (statusFilter !== "all" && subject.status !== statusFilter) {
        return false;
      }
      if (tokens.length === 0) return true;

      const chapterText = (chaptersBySubject[subject.slug] ?? [])
        .map((c) => c.searchText ?? "")
        .join(" ");

      const haystack = [
        subject.name,
        subject.groupLabel ?? "",
        subject.description,
        subject.phases ?? subject.phase,
        ...(subject.topics ?? []),
        chapterText,
      ]
        .join(" ")
        .toLowerCase();

      return tokens.every((token) => haystack.includes(token));
    });
  }, [subjects, chaptersBySubject, searchQuery, groupFilter, statusFilter]);

  const hasActiveFilter =
    searchQuery.trim().length > 0 ||
    groupFilter !== "all" ||
    statusFilter !== "all";

  function handleReset() {
    setSearchQuery("");
    setGroupFilter("all");
    setStatusFilter("all");
  }

  return (
    <section
      id="katalog"
      aria-labelledby="katalog-mapel-heading"
      className="relative scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16"
    >
      {/* Floating Search & Filter Bar */}
      <div className="-mt-12 sm:-mt-14 relative z-20 rounded-3xl bg-white border border-slate-200/90 shadow-[0_18px_50px_-20px_rgba(7,22,39,0.2)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1 min-w-0">
            <label htmlFor="portal-subject-search" className="sr-only">
              Cari nama mata pelajaran atau rumpun
            </label>
            <SearchIcon className="w-4 h-4 text-[#64748b] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="portal-subject-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama mata pelajaran, rumpun, atau topik..."
              className="w-full pl-10 pr-10 py-2.5 sm:py-3 rounded-2xl border border-slate-200 bg-[#f4f7fa] text-sm text-[#0f172a] placeholder:text-[#64748b] focus:outline-none focus:bg-white focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20 transition-all"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full text-[#64748b] hover:bg-slate-200 hover:text-[#071627] flex items-center justify-center"
              >
                <XIcon className="w-4 h-4" />
              </button>
            ) : null}
          </div>

          <div
            role="group"
            aria-label="Filter status ketersediaan"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 lg:pb-0 shrink-0"
          >
            {STATUS_FILTERS.map((item) => {
              const active = statusFilter === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(item.value)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? "bg-[#071627] text-white shadow-xs"
                      : "bg-[#f4f7fa] text-[#334155] border border-slate-200 hover:border-[#0F766E]/50"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100">
          <div
            role="group"
            aria-label="Filter rumpun mata pelajaran"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full py-0.5"
          >
            {GROUP_FILTERS.map((item) => {
              const active = groupFilter === item.value;
              const count =
                item.value === "all"
                  ? subjects.length
                  : subjects.filter((s) => s.group === item.value).length;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setGroupFilter(item.value)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? "bg-[#0F766E] text-white shadow-xs"
                      : "bg-white text-[#475569] border border-slate-200 hover:border-[#0D9488] hover:text-[#0F766E]"
                  }`}
                >
                  {item.label}{" "}
                  <span
                    className={active ? "text-teal-100" : "text-[#94a3b8]"}
                  >
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          {hasActiveFilter ? (
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-bold text-[#0F766E] hover:underline shrink-0"
            >
              Reset filter
            </button>
          ) : (
            <span className="text-xs text-[#64748b] hidden sm:inline shrink-0">
              Menampilkan {filteredSubjects.length} dari {subjects.length} mata
              pelajaran
            </span>
          )}
        </div>
      </div>

      {/* Heading Katalog */}
      <div className="mt-10 sm:mt-12 mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0F766E]">
            Kurikulum SMA Muhammadiyah 18 Jakarta
          </p>
          <h2
            id="katalog-mapel-heading"
            className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#071627] mt-1"
          >
            Katalog Mata Pelajaran
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[#64748b] max-w-md sm:text-right leading-relaxed">
          Seluruh mata pelajaran disusun dalam struktur yang seragam dan
          dikembangkan bertahap oleh tim guru sekolah.
        </p>
      </div>

      {/* Grid 12 Kartu Setara */}
      {filteredSubjects.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
          <p className="text-base font-bold text-[#071627]">
            Mata pelajaran tidak ditemukan.
          </p>
          <p className="text-sm text-[#64748b]">
            Coba kata kunci lain atau tampilkan semua rumpun dan status.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D9488] text-white text-sm font-semibold transition-colors"
          >
            Tampilkan Semua Mapel
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredSubjects.map((subject) => {
            const isActive = subject.status === "active";
            const theme = getTheme(subject.theme);
            const prog = progressMap[subject.slug];
            return (
              <article
                key={`${subject.slug}-${subject.grade}`}
                className="group h-full flex flex-col rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-[0_4px_24px_-8px_rgba(15,23,42,0.08)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                {/* Header Gradien Artistik + Pola SVG (tanpa foto lab) */}
                <div
                  className={`relative h-28 sm:h-32 w-full overflow-hidden bg-gradient-to-br ${theme.banner} shrink-0`}
                >
                  <GroupPatternSvg group={subject.group} />

                  <div className="relative z-10 h-full p-4 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full backdrop-blur-md bg-white/15 border border-white/20 text-[10px] font-bold text-white whitespace-nowrap">
                        {subject.phases ?? subject.phase}
                      </span>
                      {isActive ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold shadow-xs whitespace-nowrap">
                          <span className="w-1.5 h-1.5 rounded-full bg-white" />
                          <span>Tersedia</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full backdrop-blur-md bg-black/25 border border-white/15 text-[10px] font-semibold text-white/95 whitespace-nowrap">
                          Segera Hadir
                        </span>
                      )}
                    </div>

                    <div className="flex items-end justify-between gap-2">
                      <span className="w-11 h-11 rounded-2xl backdrop-blur-md bg-white/18 border border-white/25 text-white flex items-center justify-center shadow-sm">
                        <SubjectIcon
                          iconKey={subject.iconKey}
                          className="w-6 h-6"
                        />
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-white/80 truncate">
                        {subject.groupLabel ?? "Kurikulum SMA"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Isi Kartu */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col gap-3">
                  <div className="min-w-0">
                    <h3 className="text-base sm:text-[1.06rem] font-extrabold text-[#071627] leading-snug group-hover:text-[#0F766E] transition-colors">
                      {subject.name}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-[13px] text-[#64748b] leading-relaxed line-clamp-2">
                      {subject.description}
                    </p>
                  </div>

                  {/* Indikator tipis progres jika sudah ada di localStorage */}
                  {isActive && prog?.started ? (
                    <div className="space-y-1 pt-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold">
                        <span className="text-[#0F766E]">Progres tersimpan</span>
                        <span className="text-[#047857] tabular-nums">
                          {prog.percent}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#0F766E] transition-all duration-300"
                          style={{ width: `${prog.percent}%` }}
                        />
                      </div>
                    </div>
                  ) : null}

                  {/* Tombol rata bawah */}
                  <div className="mt-auto pt-3 border-t border-slate-100">
                    {isActive ? (
                      <Link
                        href={`/modul/${subject.slug}/${subject.grade}`}
                        className="inline-flex w-full items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:brightness-110 text-white text-xs sm:text-sm font-bold transition-all shadow-xs"
                      >
                        <span>Buka E-Modul</span>
                        <ArrowRightIcon className="w-3.5 h-3.5" />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSelectedRoadmap(subject)}
                        className={`inline-flex w-full items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#f4f7fa] hover:bg-white hover:border-slate-300 text-xs sm:text-sm font-semibold transition-all ${theme.accentText}`}
                      >
                        <span>Lihat Rencana</span>
                        <ArrowRightIcon className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal Roadmap Mapel Umum */}
      {selectedRoadmap ? (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#071627]/65 backdrop-blur-xs"
          onClick={() => setSelectedRoadmap(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="roadmap-modal-title"
        >
          <div
            className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`relative p-6 text-white bg-gradient-to-br ${
                getTheme(selectedRoadmap.theme).banner
              } overflow-hidden`}
            >
              <GroupPatternSvg group={selectedRoadmap.group} />
              <div className="relative z-10 flex items-start justify-between gap-4">
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full backdrop-blur-md bg-white/15 border border-white/20 text-[11px] font-bold">
                      {selectedRoadmap.phases ?? selectedRoadmap.phase}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-400 text-[#071627] text-[11px] font-bold">
                      Segera Hadir
                    </span>
                  </div>
                  <div className="flex items-center gap-3 pt-1">
                    <span className="w-11 h-11 rounded-2xl backdrop-blur-md bg-white/20 border border-white/25 flex items-center justify-center shrink-0">
                      <SubjectIcon
                        iconKey={selectedRoadmap.iconKey}
                        className="w-6 h-6"
                      />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase tracking-wider text-white/80 font-semibold">
                        {selectedRoadmap.groupLabel}
                      </p>
                      <h3
                        id="roadmap-modal-title"
                        className="text-xl sm:text-2xl font-extrabold leading-tight"
                      >
                        {selectedRoadmap.name}
                      </h3>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRoadmap(null)}
                  aria-label="Tutup jendela rencana mapel"
                  className="w-9 h-9 rounded-full backdrop-blur-md bg-white/15 hover:bg-white/25 border border-white/20 flex items-center justify-center shrink-0"
                >
                  <XIcon className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="space-y-1.5">
                <p className="text-sm text-[#334155] leading-relaxed">
                  {selectedRoadmap.description}
                </p>
                {selectedRoadmap.roadmapNote ? (
                  <p className="text-xs text-[#64748b] bg-[#f4f7fa] border border-slate-200 rounded-xl px-3.5 py-2.5 leading-relaxed">
                    {selectedRoadmap.roadmapNote}
                  </p>
                ) : null}
              </div>

              {selectedRoadmap.topics?.length ? (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#071627] flex items-center gap-1.5">
                    <BookOpenIcon className="w-4 h-4 text-[#0F766E]" />
                    <span>Cakupan Materi Utama</span>
                  </h4>
                  <ul className="space-y-2">
                    {selectedRoadmap.topics.map((topic) => (
                      <li
                        key={topic}
                        className="flex items-start gap-2.5 text-sm text-[#1e293b]"
                      >
                        <CheckCircleIcon className="w-4 h-4 text-[#0D9488] mt-0.5 shrink-0" />
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="rounded-2xl border border-teal-200/80 bg-teal-50/50 p-4 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F766E] flex items-center gap-1.5">
                  <SparklesIcon className="w-4 h-4" />
                  <span>Kerangka 4 Tahap Belajar Sekolah</span>
                </h4>
                <ul className="space-y-1.5 text-xs text-[#1e293b]">
                  {STANDARD_STAGES.map((stage) => (
                    <li key={stage} className="leading-relaxed">
                      {stage}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <Link
                  href="/panduan-guru"
                  onClick={() => setSelectedRoadmap(null)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#071627] hover:bg-[#0B253A] text-white text-sm font-bold transition-colors"
                >
                  <span>Panduan Guru Pengampu</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedRoadmap(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#334155] text-sm font-semibold transition-colors"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
