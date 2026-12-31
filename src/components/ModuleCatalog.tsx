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
  getGradeLabel,
  getGradeShort,
  GRADE_OPTIONS,
  type GradeLevel,
  type PortalSession,
} from "@/lib/portalSession";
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
  selectedGrade: GradeLevel;
  onSelectGrade: (grade: GradeLevel) => void;
  session: PortalSession | null;
  onLogout: () => void;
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

const COVER_GRADIENTS: Record<string, string> = {
  "teal-cyan": "bg-gradient-to-br from-[#0B2545] via-[#123A6B] to-[#0284C7]",
  "indigo-blue": "bg-gradient-to-br from-[#0F294A] via-[#1E3A8A] to-[#1D4ED8]",
  "emerald-lime": "bg-gradient-to-br from-[#0A3142] via-[#0E5E6F] to-[#0891B2]",
  "green-teal": "bg-gradient-to-br from-[#0D3B3E] via-[#115E59] to-[#0F766E]",
  "slate-cyan": "bg-gradient-to-br from-[#172554] via-[#1E3A8A] to-[#0284C7]",
  "rose-red": "bg-gradient-to-br from-[#3B1835] via-[#6D2852] to-[#9D3C67]",
  "sky-indigo": "bg-gradient-to-br from-[#4A1D2F] via-[#7A2D46] to-[#B4535E]",
  "amber-gold": "bg-gradient-to-br from-[#102F42] via-[#1D556E] to-[#2B7A94]",
  "orange-stone": "bg-gradient-to-br from-[#2C213C] via-[#4C3B69] to-[#6B548D]",
  "violet-purple":
    "bg-gradient-to-br from-[#1B3A3D] via-[#2D5E59] to-[#417E70]",
  "cyan-emerald": "bg-gradient-to-br from-[#3B2B1A] via-[#6B4B28] to-[#9A7039]",
  "emerald-gold": "bg-gradient-to-br from-[#08382B] via-[#0F5C46] to-[#197B5E]",
};

function getCoverGradient(theme?: string): string {
  if (theme && theme in COVER_GRADIENTS) {
    return COVER_GRADIENTS[theme];
  }
  return "bg-gradient-to-br from-[#0B2545] via-[#123A6B] to-[#0284C7]";
}

export function isSubjectAvailableForGrade(
  subject: SubjectEntry,
  grade: GradeLevel
): boolean {
  if (subject.status !== "active") return false;
  const gradeSlug = `kelas-${grade}`;
  if (
    Array.isArray(subject.availableGrades) &&
    subject.availableGrades.length > 0
  ) {
    return (
      subject.availableGrades.includes(grade) ||
      subject.availableGrades.includes(gradeSlug)
    );
  }
  if (Array.isArray(subject.grades) && subject.grades.length > 0) {
    return subject.grades.includes(grade) || subject.grades.includes(gradeSlug);
  }
  return subject.grade === gradeSlug;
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
  selectedGrade: GradeLevel,
  totalTabsPerChapter: number
): Record<string, { percent: number; started: boolean }> {
  const result: Record<string, { percent: number; started: boolean }> = {};
  const gradeSlug = `kelas-${selectedGrade}`;

  for (const subject of subjects) {
    if (!isSubjectAvailableForGrade(subject, selectedGrade)) continue;
    const refs = (chaptersBySubject[subject.slug] ?? []).filter(
      (ref) => ref.grade === gradeSlug
    );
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
  selectedGrade,
  onSelectGrade,
  session,
  onLogout,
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

  const isStudentLocked = session?.role === "student" && Boolean(session.grade);
  const isStaff = session?.role === "teacher" || session?.role === "admin";
  const gradeLabel = getGradeLabel(selectedGrade);
  const gradeShort = getGradeShort(selectedGrade);

  useEffect(() => {
    const refresh = () => {
      setProgressMap(
        computeProgressMap(
          subjects,
          chaptersBySubject,
          selectedGrade,
          totalTabsPerChapter
        )
      );
    };
    const frameId = window.requestAnimationFrame(refresh);
    const unsubscribe = subscribeChapterProgress(refresh);
    return () => {
      window.cancelAnimationFrame(frameId);
      unsubscribe();
    };
  }, [subjects, chaptersBySubject, selectedGrade, totalTabsPerChapter]);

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
      className="scroll-mt-20 bg-white py-12 md:py-16 relative"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Banner Sesi Siswa atau Guru/Admin */}
        {isStudentLocked ? (
          <div className="mb-6 rounded-2xl border border-[#D4A33A]/45 bg-gradient-to-r from-[#0B2545] to-[#123A6B] px-5 py-3.5 text-white flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <p className="text-xs sm:text-sm font-semibold">
              <span className="inline-block w-2 h-2 rounded-full bg-[#F0C04A] mr-2 align-middle" />
              Masuk sebagai{" "}
              <span className="text-[#F5D37A] font-bold">
                Siswa {gradeLabel}
              </span>{" "}
              &middot; Menampilkan mata pelajaran {gradeLabel}
            </p>
            <div className="flex items-center gap-3 text-xs font-bold shrink-0">
              <Link
                href="/login"
                className="text-[#F5D37A] hover:underline underline-offset-4"
              >
                Ganti Kelas
              </Link>
              <span aria-hidden="true" className="text-white/30">
                |
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="text-slate-200 hover:text-white transition-colors"
              >
                Keluar
              </button>
            </div>
          </div>
        ) : isStaff && session ? (
          <div className="mb-6 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm font-semibold text-[#0B2545]">
              <span className="inline-block w-2 h-2 rounded-full bg-[#0EA5E9] mr-2 align-middle" />
              Mode{" "}
              <span className="font-extrabold">
                {session.role === "admin" ? "Admin" : "Guru"}
              </span>{" "}
              aktif ({session.name})
            </p>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                href="/studio"
                className="rounded-full bg-[#0B2545] hover:bg-[#123A6B] text-white text-xs font-bold px-4 py-1.5 transition-colors"
              >
                Buka Studio
              </Link>
              <Link
                href="/panduan-guru"
                className="rounded-full border border-slate-300 bg-white hover:border-[#0B2545] text-[#0B2545] text-xs font-bold px-4 py-1.5 transition-colors"
              >
                Panduan Guru
              </Link>
            </div>
          </div>
        ) : null}

        {/* Header + Segmented Control Jenjang */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#B88928]">
              Katalog Mata Pelajaran &middot; {gradeLabel}
            </p>
            <h2
              id="katalog-mapel-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B2545] mt-1"
            >
              Pilih Mata Pelajaran {gradeLabel}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            {!isStudentLocked ? (
              <div
                role="tablist"
                aria-label="Pilih jenjang kelas katalog"
                className="inline-flex items-center rounded-xl bg-slate-100 border border-slate-200/80 p-1"
              >
                {GRADE_OPTIONS.map((opt) => {
                  const active = selectedGrade === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => onSelectGrade(opt.value)}
                      className={
                        active
                          ? "rounded-lg bg-[#0B2545] text-white px-3.5 py-1.5 text-xs font-bold shadow-xs transition-all whitespace-nowrap"
                          : "rounded-lg text-slate-600 hover:text-[#0B2545] px-3.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap"
                      }
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            ) : null}
            <p className="text-xs sm:text-sm font-medium text-slate-500 whitespace-nowrap">
              Menampilkan {filteredItems.length} dari {subjects.length} mata
              pelajaran
            </p>
          </div>
        </div>

        {/* Toolbar Filter Rumpun & Pencarian */}
        <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-slate-50/90 border border-slate-200/90 rounded-2xl p-2 shadow-sm">
          <div
            role="tablist"
            aria-label="Filter rumpun mata pelajaran"
            className="flex flex-wrap gap-1.5"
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
                  className={
                    active
                      ? "bg-[#0B2545] text-white shadow-sm rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all"
                      : "text-slate-600 hover:bg-white hover:text-[#0B2545] rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-all"
                  }
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64 shrink-0">
            <label htmlFor="portal-subject-search" className="sr-only">
              Cari mata pelajaran
            </label>
            <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="portal-subject-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari mata pelajaran..."
              className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-8 py-1.5 sm:py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/30 focus:border-[#0B2545] transition-all"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B2545]"
              >
                <XIcon className="w-4 h-4" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Grid 12 Kartu Kaya Visual */}
        {filteredItems.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center space-y-3">
            <p className="text-base font-bold text-[#0B2545]">
              Mata pelajaran tidak ditemukan.
            </p>
            <p className="text-sm text-slate-500">
              Coba kata kunci lain atau pilih filter Semua.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-1 inline-flex items-center justify-center rounded-xl bg-[#0B2545] hover:bg-[#123A6B] text-white text-sm font-bold px-5 py-2 transition-colors"
            >
              Tampilkan Semua Mapel
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-7">
            {filteredItems.map(({ subject, catalogIndex }) => {
              const isAvailable = isSubjectAvailableForGrade(
                subject,
                selectedGrade
              );
              const coverGradient = getCoverGradient(subject.theme);
              const prog = progressMap[subject.slug];
              const progressPercent = prog?.percent ?? 0;

              const cardClass = isAvailable
                ? "group bg-white rounded-2xl border border-[#D4A33A]/50 ring-1 ring-[#D4A33A]/55 overflow-hidden flex flex-col h-full shadow-[0_10px_28px_-10px_rgba(11,37,69,0.16)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_18px_36px_-14px_rgba(11,37,69,0.22)] hover:border-[#D4A33A]/80"
                : "group bg-white rounded-2xl border border-slate-200/90 overflow-hidden flex flex-col h-full shadow-[0_2px_12px_rgba(11,37,69,0.04)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_18px_36px_-14px_rgba(11,37,69,0.18)] hover:border-[#0B2545]/25";

              return (
                <article
                  key={`${subject.slug}-${selectedGrade}`}
                  className={cardClass}
                >
                  {/* Sampul Editorial */}
                  <div
                    className={`h-28 md:h-32 relative overflow-hidden p-3.5 flex flex-col justify-between ${coverGradient}`}
                  >
                    <div
                      aria-hidden="true"
                      className={
                        isAvailable
                          ? "pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_88%_12%,rgba(255,255,255,0.28),transparent_52%),radial-gradient(circle_at_10%_92%,rgba(240,192,74,0.34),transparent_52%)]"
                          : "pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_88%_12%,rgba(255,255,255,0.2),transparent_52%),radial-gradient(circle_at_10%_92%,rgba(212,163,58,0.18),transparent_52%)]"
                      }
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-[0.12]"
                      style={{
                        backgroundImage:
                          "radial-gradient(rgba(255,255,255,0.9) 1px, transparent 1px)",
                        backgroundSize: "14px 14px",
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-5 -bottom-5 text-white/[0.13] rotate-6 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-0"
                    >
                      <SubjectIcon
                        iconKey={subject.iconKey}
                        className="w-28 h-28"
                        strokeWidth={1.15}
                      />
                    </div>

                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span className="bg-black/20 backdrop-blur-md border border-white/15 text-white text-[10.5px] font-bold tracking-wider px-2 py-0.5 rounded-lg">
                        {catalogIndex}
                      </span>

                      {isAvailable ? (
                        <span className="bg-gradient-to-r from-[#F5D37A] to-[#D4A33A] text-[#041122] text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-md flex items-center gap-1.5 whitespace-nowrap">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#041122]" />
                          <span>Tersedia</span>
                        </span>
                      ) : (
                        <span className="bg-black/30 backdrop-blur-md border border-white/15 text-white/95 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full whitespace-nowrap">
                          Segera &middot; {gradeShort}
                        </span>
                      )}
                    </div>

                    <div className="relative z-10 flex items-end justify-between">
                      <span className="w-10 h-10 rounded-xl bg-white/18 backdrop-blur-md border border-white/30 shadow-inner flex items-center justify-center text-white transition-transform duration-300 group-hover:scale-105">
                        <SubjectIcon
                          iconKey={subject.iconKey}
                          className="w-5 h-5"
                          strokeWidth={1.9}
                        />
                      </span>
                    </div>
                  </div>

                  {/* Isi Kartu */}
                  <div className="p-4 flex flex-col flex-1">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#B88928]">
                      {subject.groupLabel ?? "Kurikulum SMA"}
                    </p>
                    <h3 className="text-[17px] font-extrabold text-[#0B2545] tracking-tight mt-0.5 leading-snug">
                      {subject.name}
                    </h3>
                    <p className="text-[12.5px] text-slate-600 leading-relaxed line-clamp-2 mt-1 flex-1">
                      {subject.description}
                    </p>

                    {isAvailable && progressPercent > 0 ? (
                      <div className="mt-3 space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span className="text-[#0B2545]">
                            {progressPercent}% selesai
                          </span>
                        </div>
                        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#0B2545] to-[#0EA5E9] rounded-full transition-all duration-300"
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>
                      </div>
                    ) : null}

                    <div className="mt-3.5 pt-3 border-t border-slate-100">
                      {isAvailable ? (
                        <Link
                          href={`/modul/${subject.slug}/kelas-${selectedGrade}`}
                          className="w-full flex items-center justify-center gap-1.5 bg-[#0B2545] hover:bg-[#123A6B] text-white text-xs font-bold py-2.5 rounded-xl shadow-sm transition-all"
                        >
                          <span>Buka Modul {gradeLabel}</span>
                          <ArrowRightIcon className="w-3.5 h-3.5" />
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSelectedRoadmap(subject)}
                          className="w-full flex items-center justify-between text-xs font-semibold text-slate-500 group-hover:text-[#0B2545] transition-colors py-1"
                        >
                          <span>Lihat rencana {gradeLabel}</span>
                          <ArrowRightIcon className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Rencana Pengembangan Mapel */}
      {selectedRoadmap ? (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#041122]/65 backdrop-blur-xs"
          onClick={() => setSelectedRoadmap(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="roadmap-modal-title"
        >
          <div
            className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white border border-slate-200 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`relative p-6 text-white overflow-hidden ${getCoverGradient(
                selectedRoadmap.theme
              )}`}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-6 -bottom-6 text-white/[0.12]"
              >
                <SubjectIcon
                  iconKey={selectedRoadmap.iconKey}
                  className="w-32 h-32"
                  strokeWidth={1.1}
                />
              </div>
              <div className="relative z-10 flex items-start justify-between gap-4">
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-[11px] font-bold">
                      {gradeLabel}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#F0C04A] text-[#041122] text-[11px] font-extrabold">
                      Segera &middot; {gradeShort}
                    </span>
                  </div>
                  <div className="pt-1">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-white/80 font-bold">
                      {selectedRoadmap.groupLabel}
                    </p>
                    <h3
                      id="roadmap-modal-title"
                      className="text-2xl font-extrabold leading-tight tracking-tight mt-0.5"
                    >
                      {selectedRoadmap.name}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRoadmap(null)}
                  aria-label="Tutup jendela rencana mapel"
                  className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 flex items-center justify-center shrink-0 transition-colors"
                >
                  <XIcon className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="space-y-2">
                <p className="text-sm text-slate-700 leading-relaxed">
                  Materi <strong>{selectedRoadmap.name}</strong> untuk{" "}
                  <strong>{gradeLabel}</strong> saat ini sedang disiapkan dalam
                  tahap pengembangan sekolah.
                </p>
                {selectedRoadmap.roadmapNote ? (
                  <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 leading-relaxed">
                    {selectedRoadmap.roadmapNote}
                  </p>
                ) : null}
              </div>

              {selectedRoadmap.topics?.length ? (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0B2545] flex items-center gap-1.5">
                    <BookOpenIcon className="w-4 h-4 text-[#B88928]" />
                    <span>Rencana Cakupan Materi</span>
                  </h4>
                  <ul className="space-y-2">
                    {selectedRoadmap.topics.map((topic) => (
                      <li
                        key={topic}
                        className="flex items-start gap-2.5 text-sm text-slate-800"
                      >
                        <CheckCircleIcon className="w-4 h-4 text-[#0EA5E9] mt-0.5 shrink-0" />
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="rounded-2xl bg-slate-50 border border-slate-200/90 p-4 space-y-2">
                <h4 className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0B2545]">
                  Standar Empat Tahap Belajar
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  {STANDARD_STAGES.map((stage) => (
                    <li key={stage} className="leading-relaxed">
                      {stage}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <Link
                  href={isStaff ? "/studio" : "/panduan-guru"}
                  onClick={() => setSelectedRoadmap(null)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#0B2545] hover:bg-[#123A6B] text-white text-sm font-bold shadow-sm transition-colors"
                >
                  <span>
                    {isStaff ? "Buka Studio Modul" : "Panduan Guru Pengampu"}
                  </span>
                  <ArrowRightIcon className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedRoadmap(null)}
                  className="px-5 py-2.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-sm font-semibold transition-colors"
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
