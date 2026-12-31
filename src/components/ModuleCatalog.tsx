"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircleIcon,
  SearchIcon,
  SubjectIcon,
  XIcon,
} from "@/components/PortalIcons";
import {
  readChapterProgress,
  subscribeChapterProgress,
} from "@/lib/safeStorage";
import type { SubjectEntry, SubjectGroup } from "@/types/emodul";

export type GroupFilter = "all" | SubjectGroup;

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
  { value: "mipa", label: "MIPA" },
  { value: "bahasa", label: "Bahasa" },
  { value: "ips", label: "IPS" },
  { value: "pai", label: "PAI" },
];

const MATTE_COVER_BG: Record<string, string> = {
  mipa: "bg-[#E5EBF2]",
  bahasa: "bg-[#EFECE4]",
  ips: "bg-[#E8ECEF]",
  pai: "bg-[#EEEBE0]",
};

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
          Math.round(
            (Math.max(1, uniqueTabs.length) / totalTabsPerChapter) * 100
          )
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

  const indexedSubjects = useMemo(
    () =>
      subjects.map((subject, idx) => ({
        subject,
        catalogIndex: String(idx + 1).padStart(2, "0"),
      })),
    [subjects]
  );

  const filteredItems = useMemo(() => {
    const tokens = searchQuery
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    return indexedSubjects.filter(({ subject }) => {
      if (groupFilter !== "all" && subject.group !== groupFilter) {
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
  }, [indexedSubjects, chaptersBySubject, searchQuery, groupFilter]);

  function handleReset() {
    setSearchQuery("");
    setGroupFilter("all");
  }

  return (
    <section
      id="katalog"
      aria-labelledby="katalog-mapel-heading"
      className="scroll-mt-20 max-w-6xl mx-auto px-5 sm:px-8 pt-16 pb-20 md:pt-20 md:pb-24"
    >
      <h2 id="katalog-mapel-heading" className="sr-only">
        Katalog Mata Pelajaran
      </h2>

      {/* Header & Filter 1 Baris */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200/80">
        <div
          role="tablist"
          aria-label="Filter rumpun mata pelajaran"
          className="flex items-center gap-6 overflow-x-auto no-scrollbar max-w-full"
        >
          {GROUP_FILTERS.map((item) => {
            const active = groupFilter === item.value;
            return (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setGroupFilter(item.value)}
                className={`pb-3 text-sm whitespace-nowrap shrink-0 transition-colors border-b-2 -mb-px ${
                  active
                    ? "border-[#0E3156] text-[#0E3156] font-semibold"
                    : "border-transparent text-[#526071] hover:text-[#0E3156] font-medium"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="relative pb-3 md:pb-2.5 w-full md:w-56 shrink-0">
          <label htmlFor="portal-subject-search" className="sr-only">
            Cari mapel
          </label>
          <SearchIcon className="w-3.5 h-3.5 text-[#526071] absolute left-0 top-1/2 -translate-y-1/2 -mt-1.5 md:-mt-1 pointer-events-none" />
          <input
            id="portal-subject-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari mapel..."
            className="w-full pl-5 pr-6 py-1 bg-transparent border-b border-slate-300 focus:border-[#0E3156] text-sm text-[#0E1726] placeholder:text-slate-400 focus:outline-none transition-colors"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Hapus pencarian"
              className="absolute right-0 top-1/2 -translate-y-1/2 -mt-1.5 md:-mt-1 text-slate-400 hover:text-[#0E3156]"
            >
              <XIcon className="w-3.5 h-3.5" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Grid 12 Kartu Rak Buku Setara */}
      {filteredItems.length === 0 ? (
        <div className="py-16 text-center space-y-3">
          <p className="text-base font-semibold text-[#0E1726]">
            Mata pelajaran tidak ditemukan.
          </p>
          <p className="text-sm text-[#526071]">
            Coba kata kunci lain atau pilih tab Semua.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-1 text-sm font-semibold text-[#0E3156] hover:text-[#0A233E] underline underline-offset-4"
          >
            Tampilkan semua mapel
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 mt-10">
          {filteredItems.map(({ subject, catalogIndex }) => {
            const isActive = subject.status === "active";
            const coverBg =
              MATTE_COVER_BG[subject.group ?? "mipa"] ?? "bg-[#E5EBF2]";
            const prog = progressMap[subject.slug];
            const progressPercent = prog?.percent ?? 0;

            const cardContent = (
              <>
                {/* Sampul Matte Minimalis */}
                <div
                  className={`aspect-[16/10] w-full rounded-xl overflow-hidden relative transition-transform duration-300 group-hover:-translate-y-1 ${coverBg}`}
                >
                  <span className="font-serif absolute top-4 left-4 text-xs tracking-[0.18em] text-[#0E3156]/60">
                    {catalogIndex}
                  </span>

                  {isActive ? (
                    <span className="absolute top-4 right-4 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#0E3156]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#B8933F]" />
                      <span>Tersedia</span>
                    </span>
                  ) : null}

                  <div className="absolute inset-0 flex items-center justify-center">
                    <SubjectIcon
                      iconKey={subject.iconKey}
                      className="w-14 h-14 text-[#0E3156]/25 transition-transform duration-300 group-hover:scale-105"
                      strokeWidth={1.1}
                    />
                  </div>
                </div>

                {/* Meta di bawah sampul */}
                <div className="pt-4 flex flex-col gap-1 flex-1">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#B8933F] font-medium">
                    {subject.groupLabel ?? "Kurikulum SMA"}
                  </p>
                  <h3 className="text-lg font-semibold text-[#0E1726] tracking-tight group-hover:text-[#0E3156] transition-colors">
                    {subject.name}
                  </h3>
                  <p className="text-sm text-[#526071] line-clamp-1">
                    {subject.description}
                  </p>

                  <div className="relative mt-auto pt-2.5 border-t border-slate-200/75 flex items-center justify-between text-xs">
                    {isActive && progressPercent > 0 ? (
                      <span
                        aria-hidden="true"
                        className="absolute -top-px left-0 h-[2px] bg-[#0E3156] transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                    ) : null}

                    {isActive ? (
                      <>
                        <span className="text-[#0E3156] font-semibold group-hover:text-[#0A233E]">
                          Buka modul &rarr;
                        </span>
                        {progressPercent > 0 ? (
                          <span className="text-[#526071] tabular-nums">
                            {progressPercent}%
                          </span>
                        ) : null}
                      </>
                    ) : (
                      <span className="text-slate-400 group-hover:text-[#526071] transition-colors">
                        Segera hadir
                      </span>
                    )}
                  </div>
                </div>
              </>
            );

            if (isActive) {
              return (
                <Link
                  key={`${subject.slug}-${subject.grade}`}
                  href={`/modul/${subject.slug}/${subject.grade}`}
                  className="group flex flex-col h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E3156] rounded-xl"
                >
                  {cardContent}
                </Link>
              );
            }

            return (
              <button
                key={`${subject.slug}-${subject.grade}`}
                type="button"
                onClick={() => setSelectedRoadmap(subject)}
                className="group flex flex-col h-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E3156] rounded-xl"
              >
                {cardContent}
              </button>
            );
          })}
        </div>
      )}

      {/* Modal Minimalis Info Rencana Pengembangan Mapel */}
      {selectedRoadmap ? (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#071B33]/55 backdrop-blur-xs"
          onClick={() => setSelectedRoadmap(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="roadmap-modal-title"
        >
          <div
            className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-[#FAFAF7] border border-slate-200 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 sm:p-7 border-b border-slate-200/80 flex items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#B8933F] font-semibold">
                  {selectedRoadmap.groupLabel} &middot;{" "}
                  {selectedRoadmap.phases ?? selectedRoadmap.phase}
                </p>
                <h3
                  id="roadmap-modal-title"
                  className="font-serif text-2xl sm:text-3xl text-[#0E1726] tracking-tight"
                >
                  {selectedRoadmap.name}
                </h3>
                <p className="text-xs text-[#526071]">
                  Status: Segera hadir dalam tahap pengembangan sekolah
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRoadmap(null)}
                aria-label="Tutup jendela rencana mapel"
                className="w-9 h-9 rounded-full text-[#526071] hover:bg-[#0E3156]/8 hover:text-[#0E3156] flex items-center justify-center shrink-0 transition-colors"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-7 space-y-6">
              <div className="space-y-2.5">
                <p className="text-sm text-[#0E1726] leading-relaxed">
                  {selectedRoadmap.description}
                </p>
                {selectedRoadmap.roadmapNote ? (
                  <p className="text-xs text-[#526071] leading-relaxed">
                    {selectedRoadmap.roadmapNote}
                  </p>
                ) : null}
              </div>

              {selectedRoadmap.topics?.length ? (
                <div className="space-y-2.5 pt-4 border-t border-slate-200/75">
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0E3156] flex items-center gap-1.5">
                    <BookOpenIcon className="w-3.5 h-3.5 text-[#B8933F]" />
                    <span>Rencana Cakupan Materi</span>
                  </h4>
                  <ul className="space-y-2">
                    {selectedRoadmap.topics.map((topic) => (
                      <li
                        key={topic}
                        className="flex items-start gap-2.5 text-sm text-[#0E1726]"
                      >
                        <CheckCircleIcon className="w-4 h-4 text-[#0E3156]/60 mt-0.5 shrink-0" />
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="space-y-2 pt-4 border-t border-slate-200/75">
                <h4 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0E3156]">
                  Standar Empat Tahap Belajar
                </h4>
                <ul className="space-y-1.5 text-xs text-[#526071]">
                  {STANDARD_STAGES.map((stage) => (
                    <li key={stage} className="leading-relaxed">
                      {stage}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200/75">
                <Link
                  href="/panduan-guru"
                  onClick={() => setSelectedRoadmap(null)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0E3156] hover:bg-[#0A233E] text-white text-xs sm:text-sm font-semibold px-5 py-2.5 transition-colors"
                >
                  <span>Panduan Guru Pengampu</span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedRoadmap(null)}
                  className="text-xs sm:text-sm font-medium text-[#526071] hover:text-[#0E3156] transition-colors px-2 py-1"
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
