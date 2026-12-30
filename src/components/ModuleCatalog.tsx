"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import ModuleProgressBadge from "@/components/ModuleProgressBadge";

export interface CatalogChapterItem {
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
  searchText: string;
}

interface ModuleCatalogProps {
  chapters: CatalogChapterItem[];
  showGradeTabs?: boolean;
  groupBySemester?: boolean;
  columns?: 2 | 3;
}

type SemesterFilter = "all" | 1 | 2;
type GradeTab = "kelas-10" | "kelas-11" | "kelas-12";

const UPCOMING_GRADES: Record<
  Exclude<GradeTab, "kelas-10">,
  {
    title: string;
    phase: string;
    subtitle: string;
    topics: string[];
  }
> = {
  "kelas-11": {
    title: "Fisika Kelas XI",
    phase: "Fase F",
    subtitle:
      "Struktur modul Fase F sedang disiapkan setelah etalase Fisika Kelas X selesai divalidasi.",
    topics: [
      "Vektor & Kinematika Gerak",
      "Dinamika Gerak & Hukum Newton",
      "Usaha, Energi, Momentum & Impuls",
      "Fluida Statis & Dinamis",
      "Suhu, Kalor & Termodinamika",
      "Gelombang Mekanik, Bunyi & Cahaya",
    ],
  },
  "kelas-12": {
    title: "Fisika Kelas XII",
    phase: "Fase F Lanjutan",
    subtitle:
      "Disiapkan sebagai rujukan belajar mendalam menuju evaluasi akhir dan penguatan konsep fisika modern.",
    topics: [
      "Listrik Statis & Kapasitor",
      "Listrik Dinamis & Rangkaian Arus Searah",
      "Medan Magnet & Gaya Lorentz",
      "Induksi Elektromagnetik & Arus Bolak-Balik",
      "Relativitas Khusus & Fisika Kuantum",
      "Fisika Inti & Radioaktivitas",
    ],
  },
};

function ChapterCard({
  chapter,
  imageSizes,
}: {
  chapter: CatalogChapterItem;
  imageSizes: string;
}) {
  const href = `/modul/${chapter.subjectSlug}/${chapter.grade}/${chapter.id}`;
  return (
    <article className="group h-full rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-lg hover:border-[#0e7490]/50 transition-all duration-300 flex flex-col">
      <Link
        href={href}
        className="block relative aspect-[16/9] w-full overflow-hidden bg-[#0f2942] shrink-0"
      >
        {chapter.coverImage ? (
          <Image
            src={chapter.coverImage}
            alt={chapter.title}
            fill
            sizes={imageSizes}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#0f2942] to-[#0e7490]" />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#071829]/75 via-[#071829]/10 to-[#071829]/25"
        />
        <span className="absolute top-3 left-3 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#0f2942]/85 backdrop-blur-sm text-white border border-white/15">
          Semester {chapter.semester === 1 ? "Ganjil" : "Genap"}
        </span>
        <span className="absolute bottom-3 left-3 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#0e7490]/92 text-white">
          Bab {chapter.order} &bull; {chapter.ayatRef}
        </span>
      </Link>

      <div className="p-5 flex-1 flex flex-col gap-4">
        <div className="space-y-1.5 min-w-0">
          <p className="text-[11px] font-semibold text-[#047857]">
            {chapter.objectivesCount} TP &bull; {chapter.phenomenaCount} fenomena
            &bull; {chapter.quizCount} soal kuis
          </p>
          <h3 className="text-lg font-bold text-[#0f2942] leading-snug group-hover:text-[#0e7490] transition-colors">
            <Link href={href} className="focus:outline-none hover:underline">
              {chapter.title}
            </Link>
          </h3>
          <p className="text-sm text-[#64748b] leading-relaxed line-clamp-2">
            {chapter.subtitle}
          </p>
        </div>

        <div className="mt-auto space-y-3 pt-3 border-t border-slate-100">
          <ModuleProgressBadge
            subjectSlug={chapter.subjectSlug}
            grade={chapter.grade}
            chapterId={chapter.id}
            variant="card"
          />

          <Link
            href={href}
            className="inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0e7490] hover:bg-[#0b5d73] text-white text-sm font-semibold transition-colors"
          >
            <span>Buka Bab</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function ModuleCatalog({
  chapters,
  showGradeTabs = false,
  groupBySemester = false,
  columns = 3,
}: ModuleCatalogProps) {
  const [activeGrade, setActiveGrade] = useState<GradeTab>("kelas-10");
  const [searchQuery, setSearchQuery] = useState("");
  const [semesterFilter, setSemesterFilter] = useState<SemesterFilter>("all");

  const sem1Count = useMemo(
    () => chapters.filter((c) => c.semester === 1).length,
    [chapters]
  );
  const sem2Count = useMemo(
    () => chapters.filter((c) => c.semester === 2).length,
    [chapters]
  );

  const filteredChapters = useMemo(() => {
    const tokens = searchQuery
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    return chapters.filter((chapter) => {
      if (semesterFilter !== "all" && chapter.semester !== semesterFilter) {
        return false;
      }
      if (tokens.length === 0) return true;
      return tokens.every((token) => chapter.searchText.includes(token));
    });
  }, [chapters, searchQuery, semesterFilter]);

  const gridClass =
    columns === 2 ? "grid gap-6 md:grid-cols-2" : "grid gap-6 md:grid-cols-3";
  const imageSizes =
    columns === 2
      ? "(max-width: 768px) 100vw, 50vw"
      : "(max-width: 768px) 100vw, 33vw";

  const hasActiveFilter =
    searchQuery.trim().length > 0 || semesterFilter !== "all";

  function handleResetFilters() {
    setSearchQuery("");
    setSemesterFilter("all");
  }

  return (
    <div className="space-y-6">
      {/* Rak Tingkat Kelas Fisika (opsional di /) */}
      {showGradeTabs ? (
        <div
          role="tablist"
          aria-label="Pilih tingkat kelas Fisika"
          className="grid gap-3 sm:grid-cols-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeGrade === "kelas-10"}
            onClick={() => setActiveGrade("kelas-10")}
            className={`text-left rounded-2xl border p-4 transition-all ${
              activeGrade === "kelas-10"
                ? "bg-[#0f2942] border-[#0f2942] text-white shadow-md"
                : "bg-white border-slate-200 text-[#0f2942] hover:border-[#0e7490]/50"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-extrabold text-base">Kelas X</span>
              <span
                className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${
                  activeGrade === "kelas-10"
                    ? "bg-[#047857] text-white"
                    : "bg-emerald-50 text-[#047857] border border-emerald-200"
                }`}
              >
                Aktif &mdash; {chapters.length} Bab
              </span>
            </div>
            <p
              className={`text-xs mt-1 ${
                activeGrade === "kelas-10" ? "text-cyan-100" : "text-[#64748b]"
              }`}
            >
              Fase E &bull; Pengukuran, Energi, Iklim
            </p>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeGrade === "kelas-11"}
            onClick={() => setActiveGrade("kelas-11")}
            className={`text-left rounded-2xl border p-4 transition-all ${
              activeGrade === "kelas-11"
                ? "bg-[#0f2942] border-[#0f2942] text-white shadow-md"
                : "bg-white border-dashed border-slate-300 text-[#0f2942] hover:border-[#d97706]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-extrabold text-base">Kelas XI</span>
              <span
                className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${
                  activeGrade === "kelas-11"
                    ? "bg-[#d97706] text-white"
                    : "bg-amber-50 text-[#d97706] border border-amber-200"
                }`}
              >
                Segera Hadir
              </span>
            </div>
            <p
              className={`text-xs mt-1 ${
                activeGrade === "kelas-11" ? "text-cyan-100" : "text-[#64748b]"
              }`}
            >
              Fase F &bull; Mekanika, Fluida, Gelombang
            </p>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeGrade === "kelas-12"}
            onClick={() => setActiveGrade("kelas-12")}
            className={`text-left rounded-2xl border p-4 transition-all ${
              activeGrade === "kelas-12"
                ? "bg-[#0f2942] border-[#0f2942] text-white shadow-md"
                : "bg-white border-dashed border-slate-300 text-[#0f2942] hover:border-[#d97706]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-extrabold text-base">Kelas XII</span>
              <span
                className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${
                  activeGrade === "kelas-12"
                    ? "bg-[#d97706] text-white"
                    : "bg-amber-50 text-[#d97706] border border-amber-200"
                }`}
              >
                Segera Hadir
              </span>
            </div>
            <p
              className={`text-xs mt-1 ${
                activeGrade === "kelas-12" ? "text-cyan-100" : "text-[#64748b]"
              }`}
            >
              Fase F Lanjutan &bull; Listrik, Magnet, Modern
            </p>
          </button>
        </div>
      ) : null}

      {/* Panel Kelas XI / XII (Segera Hadir) */}
      {showGradeTabs && activeGrade !== "kelas-10" ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 max-w-2xl">
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-bold uppercase tracking-wider text-[#d97706]">
                {UPCOMING_GRADES[activeGrade].phase} &bull; Segera Hadir
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#0f2942]">
                {UPCOMING_GRADES[activeGrade].title}
              </h3>
              <p className="text-sm text-[#64748b] leading-relaxed">
                {UPCOMING_GRADES[activeGrade].subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveGrade("kelas-10")}
              className="px-4 py-2 rounded-xl bg-[#0e7490] hover:bg-[#0b5d73] text-white text-xs sm:text-sm font-semibold transition-colors shrink-0"
            >
              Kembali ke Kelas X
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {UPCOMING_GRADES[activeGrade].topics.map((topic, idx) => (
              <div
                key={topic}
                className="rounded-xl border border-slate-200 bg-[#f8fafc] px-4 py-3 flex items-center gap-3"
              >
                <span className="w-7 h-7 rounded-lg bg-slate-200/80 text-[#0f2942] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="text-sm font-medium text-[#1e293b]">
                  {topic}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Panel Kelas X Aktif: Pencarian Cepat + Filter Semester + Kartu Bab */
        <div className="space-y-6">
          {/* Toolbar Pencarian & Filter */}
          <div className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex-1 min-w-0">
              <label htmlFor="catalog-search" className="sr-only">
                Cari bab, konsep, atau tujuan belajar
              </label>
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 text-[#64748b] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                id="catalog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari bab, subjudul, konsep, atau tujuan belajar..."
                className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 bg-[#f8fafc] text-sm text-[#1e293b] placeholder:text-[#64748b] focus:outline-none focus:bg-white focus:border-[#0e7490] focus:ring-2 focus:ring-[#0e7490]/15"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Hapus kata kunci pencarian"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full text-[#64748b] hover:bg-slate-200 hover:text-[#0f2942] flex items-center justify-center text-sm font-bold"
                >
                  &times;
                </button>
              ) : null}
            </div>

            <div
              role="group"
              aria-label="Filter semester"
              className="flex flex-wrap items-center gap-1.5 shrink-0"
            >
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
                    className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? "bg-[#0e7490] text-white shadow-xs"
                        : "bg-[#f8fafc] text-[#1e293b] border border-slate-200 hover:border-[#0e7490]/50"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Info hasil pencarian */}
          {hasActiveFilter ? (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#64748b]">
              <p>
                Menampilkan{" "}
                <strong className="text-[#0f2942]">
                  {filteredChapters.length}
                </strong>{" "}
                dari {chapters.length} bab
                {searchQuery.trim() ? (
                  <>
                    {" "}
                    untuk kata kunci{" "}
                    <strong className="text-[#0f2942]">
                      &ldquo;{searchQuery.trim()}&rdquo;
                    </strong>
                  </>
                ) : null}
                .
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="font-semibold text-[#0e7490] hover:underline"
              >
                Reset filter
              </button>
            </div>
          ) : null}

          {/* Empty state */}
          {filteredChapters.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center space-y-3">
              <p className="text-base font-bold text-[#0f2942]">
                Tidak ada bab yang cocok dengan pencarian Anda.
              </p>
              <p className="text-sm text-[#64748b]">
                Coba kata kunci lain seperti &ldquo;jangka sorong&rdquo;,
                &ldquo;kincir air&rdquo;, &ldquo;albedo&rdquo;, atau reset
                filter semester.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-4 py-2 rounded-xl bg-[#0e7490] hover:bg-[#0b5d73] text-white text-sm font-semibold transition-colors"
              >
                Tampilkan Semua Bab
              </button>
            </div>
          ) : groupBySemester && semesterFilter === "all" ? (
            <div className="space-y-10">
              {[
                {
                  label: "Semester Ganjil (1)",
                  items: filteredChapters.filter((c) => c.semester === 1),
                },
                {
                  label: "Semester Genap (2)",
                  items: filteredChapters.filter((c) => c.semester === 2),
                },
              ]
                .filter((group) => group.items.length > 0)
                .map((group) => (
                  <section key={group.label} className="space-y-5">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                      <h2 className="text-xl sm:text-2xl font-bold text-[#0f2942]">
                        {group.label}
                      </h2>
                      <span className="text-xs font-semibold text-[#64748b] bg-white border border-slate-200 px-3 py-1 rounded-full shrink-0">
                        {group.items.length} bab
                      </span>
                    </div>
                    <div className={gridClass}>
                      {group.items.map((chapter) => (
                        <ChapterCard
                          key={chapter.id}
                          chapter={chapter}
                          imageSizes={imageSizes}
                        />
                      ))}
                    </div>
                  </section>
                ))}
            </div>
          ) : (
            <div className={gridClass}>
              {filteredChapters.map((chapter) => (
                <ChapterCard
                  key={chapter.id}
                  chapter={chapter}
                  imageSizes={imageSizes}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
