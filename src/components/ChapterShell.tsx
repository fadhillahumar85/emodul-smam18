"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import EnergiActionWidgets from "@/components/actions/EnergiActionWidgets";
import IklimActionWidgets from "@/components/actions/IklimActionWidgets";
import EnergiWidgets from "@/components/concepts/EnergiWidgets";
import IklimWidgets from "@/components/concepts/IklimWidgets";
import PengukuranWidgets from "@/components/concepts/PengukuranWidgets";
import LabRenderer from "@/components/labs/LabRenderer";
import MediaSlot from "@/components/MediaSlot";
import PrintableLkpd from "@/components/PrintableLkpd";
import QuizEngine from "@/components/QuizEngine";
import SlideDeckViewer from "@/components/SlideDeckViewer";
import TeacherRoster from "@/components/TeacherRoster";
import {
  readChapterProgress,
  writeChapterProgress,
} from "@/lib/safeStorage";
import type {
  ModuleData,
  SelfHostedMediaConfig,
  TeacherProfile,
} from "@/types/emodul";

const LAPORAN_SISTEMATIKA = [
  "I. Judul Percobaan",
  "II. Tujuan Percobaan",
  "III. Dasar Teori (dengan sitasi sumber tepercaya)",
  "IV. Alat dan Bahan",
  "V. Variabel Penelitian (bebas, terikat, kontrol)",
  "VI. Langkah Kerja",
  "VII. Data Hasil Pengamatan (minimal N = 5 pengulangan, jujur apa adanya)",
  "VIII. Analisis Data & Pembahasan (rata-rata ρ̄, Δρ, KR %, perbandingan material)",
  "IX. Kesimpulan & Daftar Pustaka (hindari blogspot, wordpress, dan wikipedia)",
];

interface ChapterShellProps {
  moduleData: ModuleData;
  teachers: TeacherProfile[];
  subjectName: string;
  gradeLabel: string;
}

const TABS = [
  {
    id: "beranda",
    label: "Beranda",
    stage: "Pengantar & TP",
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1z" />
      </svg>
    ),
  },
  {
    id: "fenomena",
    label: "1. Fenomena",
    stage: "Concrete Experience",
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4M12 8h.01" />
      </svg>
    ),
  },
  {
    id: "lab",
    label: "2. Lab",
    stage: "Reflective Observation",
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 3h6M10 3v6.5L4.8 18.2A2 2 0 0 0 6.5 21h11a2 2 0 0 0 1.7-2.8L14 9.5V3" />
        <path d="M7.5 15h9" />
      </svg>
    ),
  },
  {
    id: "konsep",
    label: "3. Konsep",
    stage: "Abstract Conceptualization",
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    ),
  },
  {
    id: "evaluasi",
    label: "4. Aksi & Kuis",
    stage: "Active Experimentation",
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
  },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function ChapterShell({
  moduleData,
  teachers,
  subjectName,
  gradeLabel,
}: ChapterShellProps) {
  const [activeTab, setActiveTab] = useState<TabId>("beranda");
  const [visitedTabs, setVisitedTabs] = useState<string[]>(["beranda"]);
  const [hypothesis, setHypothesis] = useState("");
  const [commitment, setCommitment] = useState("");
  const [bestQuizScore, setBestQuizScore] = useState<number | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [openEnrich, setOpenEnrich] = useState<"biologi" | "kimia" | null>(null);

  const { subjectSlug, grade, id: chapterId } = moduleData;
  const selfMedia: SelfHostedMediaConfig | null = !Array.isArray(moduleData.media)
    ? moduleData.media
    : null;
  const legacyMediaList = Array.isArray(moduleData.media) ? moduleData.media : [];

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      const progress = readChapterProgress(subjectSlug, grade, chapterId);
      const validTab = TABS.some((t) => t.id === progress.activeTab)
        ? (progress.activeTab as TabId)
        : "beranda";
      const mergedVisited = Array.from(
        new Set(["beranda", ...progress.visitedTabs, validTab])
      );
      setActiveTab(validTab);
      setVisitedTabs(mergedVisited);
      setHypothesis(progress.hypothesis);
      setCommitment(progress.commitment);
      setBestQuizScore(progress.bestQuizScore);
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [subjectSlug, grade, chapterId]);

  const activeIndex = TABS.findIndex((t) => t.id === activeTab);
  const progressPercent = Math.round((visitedTabs.length / TABS.length) * 100);

  function goToTab(tabId: TabId) {
    setActiveTab(tabId);
    const nextVisited = Array.from(new Set([...visitedTabs, tabId]));
    setVisitedTabs(nextVisited);
    writeChapterProgress(subjectSlug, grade, chapterId, {
      activeTab: tabId,
      visitedTabs: nextVisited,
    });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleSaveText(
    field: "hypothesis" | "commitment",
    value: string
  ) {
    if (field === "hypothesis") setHypothesis(value);
    if (field === "commitment") setCommitment(value);
    writeChapterProgress(subjectSlug, grade, chapterId, { [field]: value });
    setSavedNotice("Tersimpan otomatis di perangkat ini.");
    window.setTimeout(() => setSavedNotice(null), 2000);
  }

  const prevTab = activeIndex > 0 ? TABS[activeIndex - 1] : null;
  const nextTab = activeIndex < TABS.length - 1 ? TABS[activeIndex + 1] : null;

  return (
    <div className="w-full">
      {/* Lembar LKPD A4 Siap Cetak PDF (khusus @media print) */}
      <PrintableLkpd
        moduleData={moduleData}
        subjectName={subjectName}
        gradeLabel={gradeLabel}
        hypothesis={hypothesis}
        commitment={commitment}
      />

      {/* Hero Mini Berlatar Cover Bab */}
      <section className="no-print relative w-full min-h-[270px] sm:min-h-[300px] overflow-hidden bg-[#0f2942] text-white">
        {moduleData.coverImage ? (
          <Image
            src={moduleData.coverImage}
            alt=""
            aria-hidden="true"
            fill
            preload
            sizes="100vw"
            className="object-cover object-center"
          />
        ) : null}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#071829]/92 via-[#0f2942]/82 to-[#0f2942]/58"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#071829]/45 via-transparent to-[#071829]/90"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-14 space-y-4">
          {/* Breadcrumb + tombol Cetak */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-cyan-100/90">
            <div className="flex flex-wrap items-center gap-1.5">
              <Link href="/" className="hover:text-white transition-colors">
                Portal
              </Link>
              <span>/</span>
              <Link
                href={`/modul/${subjectSlug}/${grade}`}
                className="hover:text-white transition-colors"
              >
                {subjectName} {gradeLabel}
              </Link>
              <span>/</span>
              <span className="font-semibold text-white">
                Bab {moduleData.order}
              </span>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/30 bg-white/12 hover:bg-white/22 backdrop-blur-sm text-white text-xs font-semibold transition-colors"
            >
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
                <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <rect width="12" height="8" x="6" y="14" />
              </svg>
              <span>Cetak LKPD (PDF)</span>
            </button>
          </div>

          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="px-2.5 py-1 rounded-full bg-[#0e7490] text-white">
                Semester {moduleData.semester === 1 ? "Ganjil (1)" : "Genap (2)"}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-xs border border-white/15">
                Bab {moduleData.order} · {gradeLabel}
              </span>
              {bestQuizScore !== null ? (
                <span className="px-2.5 py-1 rounded-full bg-[#047857] text-white">
                  Skor Kuis Terbaik: {bestQuizScore}
                </span>
              ) : null}
            </div>

            <h1 className="mt-3 text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-tight drop-shadow-sm">
              {moduleData.title}
            </h1>

            <p className="mt-2 text-sm sm:text-base text-slate-200 leading-relaxed">
              {moduleData.subtitle}
            </p>

            {/* Tadabbur singkat */}
            <p className="mt-3 inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm text-emerald-100 bg-[#047857]/35 border border-emerald-300/30 backdrop-blur-xs rounded-xl px-3 py-1.5">
              <span className="font-bold text-emerald-200">
                {moduleData.ayat.ref}
              </span>
              <span className="italic">
                &ldquo;{moduleData.ayat.translation}&rdquo;
              </span>
            </p>
          </div>

          {/* Progress Bar */}
          <div className="max-w-md pt-1">
            <div className="flex items-center justify-between text-xs text-cyan-100 mb-1.5">
              <span>Progres belajar bab ini</span>
              <span className="font-bold text-white">
                {visitedTabs.length}/{TABS.length} tahap ({progressPercent}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0e7490] to-cyan-300 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Container Utama + Floating Rounded Pill Tab Bar (khusus layar; saat print memakai PrintableLkpd) */}
      <div className="no-print max-w-6xl mx-auto px-4 sm:px-6 pb-8 sm:pb-12">
        {/* Floating Pill Bar (sedikit overlap ke hero mini + sticky saat di-scroll) */}
        <div className="no-print -mt-6 sticky top-[4.5rem] z-30 mb-6">
          <div
            role="tablist"
            aria-label="Alur Experiential Learning"
            className="bg-white/95 backdrop-blur-md shadow-lg rounded-2xl border border-slate-200 p-1.5 flex items-center gap-1 overflow-x-auto no-scrollbar"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              const isVisited = visitedTabs.includes(tab.id);
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => goToTab(tab.id)}
                  className={`relative shrink-0 flex-1 min-w-[max-content] inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${isActive
                    ? "bg-[#0e7490] text-white shadow-sm"
                    : "text-[#1e293b] hover:bg-slate-100 hover:text-[#0f2942]"
                    }`}
                >
                  <span className={isActive ? "text-cyan-100" : "text-[#0e7490]"}>
                    {tab.icon}
                  </span>
                  <span>{tab.label}</span>
                  {isVisited && !isActive ? (
                    <span
                      title="Sudah dibuka"
                      className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#047857] text-white shrink-0"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="w-2.5 h-2.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={3.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* KONTEN TAB 0: BERANDA BAB */}
        <div
          className={
            activeTab === "beranda"
              ? "space-y-6"
              : "hidden print:block print:space-y-4"
          }
        >
          {/* Tadabbur Ayat (ISMUBA) */}
          <section className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-5 sm:p-6 print-panel">
            <p className="text-xs font-bold uppercase tracking-wider text-[#047857]">
              Tadabbur · {moduleData.ayat.ref}
            </p>
            {moduleData.ayat.arabic ? (
              <p
                dir="rtl"
                lang="ar"
                className="mt-3 text-right text-xl sm:text-2xl leading-loose font-serif text-[#0f2942]"
              >
                {moduleData.ayat.arabic}
              </p>
            ) : null}
            <blockquote className="mt-3 text-sm sm:text-base font-medium text-[#1e293b] italic">
              &ldquo;{moduleData.ayat.translation}&rdquo;
            </blockquote>
            <p className="mt-2 text-xs sm:text-sm text-[#64748b] leading-relaxed">
              {moduleData.ayat.reflection}
            </p>
          </section>

          {/* Tujuan Pembelajaran */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs print-panel">
            <h2 className="text-lg font-bold text-[#0f2942]">
              Tujuan Pembelajaran (TP)
            </h2>
            <ol className="mt-3 space-y-2.5 text-sm text-[#1e293b]">
              {moduleData.objectives.map((obj, idx) => (
                <li key={obj} className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#0e7490] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{obj}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* Peta 4 Tahap Kolb */}
          <section className="no-print rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
            <h2 className="text-lg font-bold text-[#0f2942]">
              Alur Experiential Learning (David Kolb)
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {TABS.slice(1).map((step, i) => (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => goToTab(step.id)}
                  className="text-left rounded-xl border border-slate-200 bg-[#f8fafc] hover:border-[#0e7490] p-4 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0e7490]">
                      Tahap {i + 1}
                    </span>
                    <span className="text-[#0e7490]">{step.icon}</span>
                  </div>
                  <p className="font-bold text-[#0f2942] mt-1.5">
                    {step.label}
                  </p>
                  <p className="text-xs text-[#64748b] mt-0.5">{step.stage}</p>
                </button>
              ))}
            </div>
          </section>

          {/* Miskonsepsi Kunci */}
          {moduleData.misconceptions.length > 0 ? (
            <section className="rounded-xl border border-amber-200 bg-amber-50/60 p-5 sm:p-6 print-panel">
              <h2 className="text-base sm:text-lg font-bold text-[#0f2942]">
                Luruskan Miskonsepsi Kunci
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {moduleData.misconceptions.map((m, idx) => (
                  <article
                    key={m.id ?? `misc-${idx}`}
                    className="rounded-lg bg-white border border-amber-200 p-4 text-sm"
                  >
                    <p className="text-xs font-bold uppercase text-[#dc2626]">
                      Miskonsepsi
                    </p>
                    <p className="mt-1 text-[#1e293b]">{m.myth}</p>
                    <p className="mt-3 text-xs font-bold uppercase text-[#047857]">
                      Konsep Benar
                    </p>
                    <p className="mt-1 font-medium text-[#0f2942]">
                      {m.fact ?? m.truth}
                    </p>
                    {m.explanation ? (
                      <p className="mt-2 text-xs text-[#64748b]">
                        {m.explanation}
                      </p>
                    ) : null}
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {moduleData.referencePdf ? (
            <MediaSlot asset={moduleData.referencePdf} />
          ) : null}

          <TeacherRoster
            teachers={teachers}
            heading="Guru Pengampu Bab Ini"
            compact
          />
        </div>

        {/* KONTEN TAB 1: FENOMENA */}
        <div
          className={
            activeTab === "fenomena"
              ? "space-y-6"
              : "hidden print:block print:space-y-4 print:mt-6"
          }
        >
          <div className="grid gap-4 md:grid-cols-3">
            {moduleData.phenomena.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col gap-3 print-panel"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  {item.label ? (
                    <span className="font-semibold text-[#0e7490] bg-cyan-50 px-2.5 py-0.5 rounded-full">
                      {item.label}
                    </span>
                  ) : null}
                  {item.date ? (
                    <span className="text-[#64748b]">{item.date}</span>
                  ) : null}
                </div>
                <h2 className="text-lg font-bold text-[#0f2942] leading-snug">
                  {item.title}
                </h2>
                <p className="text-sm text-[#1e293b] leading-relaxed">
                  {item.summary}
                </p>
                <div className="rounded-lg bg-amber-50 border border-amber-200 p-3.5 text-sm">
                  <p className="text-xs font-bold uppercase text-[#d97706]">
                    Pertanyaan Pemantik
                  </p>
                  <p className="mt-1 font-medium text-[#0f2942]">
                    {item.promptQuestion}
                  </p>
                </div>
                {item.characterNote ? (
                  <p className="text-xs text-[#047857] font-medium">
                    Nilai Karakter: {item.characterNote}
                  </p>
                ) : null}
                {item.source ? (
                  <p className="mt-auto pt-2 border-t border-slate-100 text-[11px] text-[#64748b]">
                    Sumber: {item.source}
                  </p>
                ) : null}
              </article>
            ))}
          </div>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs print-panel">
            <label
              htmlFor={`hypothesis-${chapterId}`}
              className="block text-base font-bold text-[#0f2942]"
            >
              Hipotesis Awal Saya
            </label>
            <p className="text-xs sm:text-sm text-[#64748b] mt-1">
              Tuliskan dugaan awalmu berdasarkan fenomena di atas. Catatan ini
              tersimpan lokal di browser perangkatmu.
            </p>
            <textarea
              id={`hypothesis-${chapterId}`}
              rows={4}
              value={hypothesis}
              onChange={(e) => handleSaveText("hypothesis", e.target.value)}
              placeholder="Menurut pengamatan awal saya, ..."
              className="mt-3 w-full rounded-lg border border-slate-300 bg-[#f8fafc] p-3 text-sm text-[#1e293b] focus:outline-none focus:border-[#0e7490] focus:ring-2 focus:ring-[#0e7490]/20"
            />
            {savedNotice ? (
              <p className="mt-1.5 text-xs text-[#047857] font-medium">
                {savedNotice}
              </p>
            ) : null}
          </section>
        </div>

        {/* KONTEN TAB 2: VIRTUAL LAB */}
        <div
          className={
            activeTab === "lab"
              ? "space-y-6"
              : "hidden print:block print:space-y-4 print:mt-6"
          }
        >
          <LabRenderer
            labConfig={moduleData.labConfig}
            subjectSlug={subjectSlug}
            grade={grade}
            chapterId={chapterId}
          />
        </div>

        {/* KONTEN TAB 3: KONSEP */}
        <div
          className={
            activeTab === "konsep"
              ? "space-y-6"
              : "hidden print:block print:space-y-4 print:mt-6"
          }
        >
          <div className="space-y-5">
            {moduleData.conceptSections.map((sec, idx) => {
              const sectionTitle = sec.heading ?? sec.title ?? `Bagian ${idx + 1}`;
              const bullets = sec.bullets ?? sec.keyPoints ?? [];
              const formulaExpr = sec.formula?.expr ?? sec.formulaNote;
              const formulaNote = sec.formula?.note;

              return (
                <article
                  key={sec.id ?? sec.diagramId ?? `cs-${idx}`}
                  className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4 print-panel"
                >
                  <div>
                    <h2 className="text-lg font-bold text-[#0f2942]">
                      {sectionTitle}
                    </h2>
                    {sec.summary ? (
                      <p className="mt-2 text-sm text-[#1e293b] leading-relaxed">
                        {sec.summary}
                      </p>
                    ) : null}
                  </div>

                  {bullets.length ? (
                    <ul className="space-y-1.5 text-sm text-[#1e293b]">
                      {bullets.map((pt) => (
                        <li key={pt} className="flex items-start gap-2.5">
                          <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#0e7490] shrink-0" />
                          <span className="leading-relaxed">{pt}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  {formulaExpr ? (
                    <div className="rounded-xl bg-[#f8fafc] border border-slate-200 px-4 py-3 space-y-1">
                      <p className="font-mono text-xs sm:text-sm font-bold text-[#0f2942] break-words">
                        {formulaExpr}
                      </p>
                      {formulaNote ? (
                        <p className="text-xs text-[#64748b] leading-relaxed">
                          {formulaNote}
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  {sec.diagramId ? (
                    <div className="pt-1">
                      <PengukuranWidgets diagramId={sec.diagramId} />
                      <EnergiWidgets diagramId={sec.diagramId} />
                      <IklimWidgets diagramId={sec.diagramId} />
                    </div>
                  ) : null}

                  {sec.sourceNote ? (
                    <p className="text-[11px] text-[#64748b]">
                      Catatan: {sec.sourceNote}
                    </p>
                  ) : null}
                </article>
              );
            })}
          </div>

          {/* Contoh Soal Bertahap */}
          {moduleData.workedExamples.length > 0 ? (
            <section className="space-y-4">
              <h2 className="text-lg font-bold text-[#0f2942]">
                Contoh Soal Bertahap
              </h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {moduleData.workedExamples.map((ex, idx) => (
                  <article
                    key={ex.id ?? `we-${idx}`}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between gap-3 print-panel"
                  >
                    <div>
                      <p className="text-xs font-bold uppercase text-[#0e7490]">
                        Contoh {idx + 1}
                      </p>
                      <h3 className="font-bold text-[#0f2942] mt-1">
                        {ex.title}
                      </h3>
                      <p className="text-sm text-[#1e293b] mt-2 leading-relaxed">
                        {ex.problem}
                      </p>
                      <div className="mt-3 text-xs sm:text-sm space-y-2">
                        {ex.given?.length ? (
                          <>
                            <p className="font-semibold text-[#0f2942]">
                              Diketahui:
                            </p>
                            <ul className="list-disc list-inside text-[#64748b] space-y-0.5">
                              {ex.given.map((g) => (
                                <li key={g}>{g}</li>
                              ))}
                            </ul>
                          </>
                        ) : null}
                        <p className="font-semibold text-[#0f2942] pt-1">
                          Langkah:
                        </p>
                        <ol className="list-decimal list-inside text-[#1e293b] space-y-1">
                          {ex.steps.map((s) => (
                            <li key={s}>{s}</li>
                          ))}
                        </ol>
                      </div>
                    </div>
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs sm:text-sm font-bold text-[#047857]">
                      Hasil: {ex.answer}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {/* Presentasi Bawaan (SlideDeckViewer) */}
          {moduleData.slideDeck?.length ? (
            <SlideDeckViewer
              slides={moduleData.slideDeck}
              title={`Salindia Pembelajaran — ${moduleData.title}`}
              pptxPath={selfMedia?.pptxPath}
              deckPdfPath={selfMedia?.deckPdfPath}
            />
          ) : null}

          {/* Media Mandiri Self-Hosted (Video MP4 & PDF) */}
          {selfMedia ? (
            <section className="no-print space-y-4">
              <h2 className="text-lg font-bold text-[#0f2942]">
                Video Pembelajaran &amp; Dokumen Referensi (Self-Hosted)
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                <MediaSlot
                  kind="self-hosted-video"
                  title="Video Pembelajaran (.mp4)"
                  videoPath={selfMedia.videoPath}
                />
                <MediaSlot
                  kind="self-hosted-pdf"
                  title="Modul / Buku Referensi (.pdf)"
                  pdfPath={selfMedia.pdfPath}
                />
              </div>
            </section>
          ) : legacyMediaList.length > 0 ? (
            <section className="no-print space-y-4">
              <h2 className="text-lg font-bold text-[#0f2942]">
                Media Pembelajaran Pendukung
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {legacyMediaList.map((asset, idx) => (
                  <MediaSlot key={asset.id ?? `media-${idx}`} asset={asset} />
                ))}
              </div>
            </section>
          ) : null}
        </div>

        {/* KONTEN TAB 4: AKSI & EVALUASI */}
        <div
          className={
            activeTab === "evaluasi"
              ? "space-y-6"
              : "hidden print:block print:space-y-4 print:mt-6"
          }
        >
          {(moduleData.actionTitle || moduleData.actionPrompt) && (
            <section className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5 print-panel">
              <h2 className="text-base sm:text-lg font-bold text-[#0f2942]">
                {moduleData.actionTitle ?? "Aksi Nyata"}
              </h2>
              <p className="mt-2 text-sm text-[#1e293b] leading-relaxed">
                {moduleData.actionPrompt}
              </p>
            </section>
          )}

          {/* Khusus Bab 3 Pemanasan Global: Audit CO₂, Banding Hipotesis & Rubrik /48 × 100 */}
          {chapterId === "pemanasan-global" ? (
            <IklimActionWidgets
              subjectSlug={subjectSlug}
              grade={grade}
              chapterId={chapterId}
              liveHypothesis={hypothesis}
              liveCommitment={commitment}
              onCommitmentChange={setCommitment}
            />
          ) : null}

          {/* Khusus Bab 2 Energi Terbarukan: Kalkulator kWh, Prototipe & Angket DeWaters 2013 */}
          {chapterId === "energi-terbarukan" ? (
            <EnergiActionWidgets
              subjectSlug={subjectSlug}
              grade={grade}
              chapterId={chapterId}
            />
          ) : null}

          {/* Khusus Bab 1 Pengukuran: Sistematika Laporan, Pengayaan Lintas Mapel & Cetak LKPD */}
          {chapterId === "pengukuran" ? (
            <div className="space-y-5">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4 print-panel">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#0e7490]">
                      Tugas Praktikum Baut (Aktivitas 1.7)
                    </p>
                    <h2 className="text-lg font-bold text-[#0f2942] mt-0.5">
                      Sistematika Laporan Praktikum (I–IX)
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="no-print inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0f2942] hover:bg-[#091b2d] text-white text-xs sm:text-sm font-bold transition-colors"
                  >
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
                      <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                      <rect width="12" height="8" x="6" y="14" />
                    </svg>
                    <span>Cetak LKPD (PDF)</span>
                  </button>
                </div>

                <ol className="grid gap-2 sm:grid-cols-2 text-xs sm:text-sm text-[#1e293b]">
                  {LAPORAN_SISTEMATIKA.map((item) => (
                    <li
                      key={item}
                      className="rounded-lg bg-[#f8fafc] border border-slate-200 px-3 py-2 font-medium"
                    >
                      {item}
                    </li>
                  ))}
                </ol>

                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs sm:text-sm text-[#1e293b]">
                  <strong className="text-[#d97706]">Aturan Sitasi Sumber Tepercaya:</strong>{" "}
                  Gunakan buku teks Kemendikbudristek, jurnal ilmiah, BMKG/BRIN/ESDM,
                  atau repositori universitas (.ac.id / .edu). Hindari{" "}
                  <strong>blogspot</strong>, <strong>wordpress</strong> pribadi,
                  dan <strong>wikipedia</strong> sebagai rujukan utama laporan.
                </div>
              </section>

              {/* Accordion Pengayaan Lintas Mapel */}
              <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs print-panel">
                <div className="px-5 py-4 bg-[#f8fafc] border-b border-slate-200">
                  <h2 className="text-base sm:text-lg font-bold text-[#0f2942]">
                    Pengayaan Lintas Mapel (Opsional)
                  </h2>
                  <p className="text-xs text-[#64748b] mt-0.5">
                    Penerapan prinsip pengukuran teliti pada Biologi dan Kimia.
                  </p>
                </div>

                <div className="divide-y divide-slate-200">
                  {/* Biologi */}
                  <div>
                    <button
                      type="button"
                      aria-expanded={openEnrich === "biologi"}
                      onClick={() =>
                        setOpenEnrich((prev) =>
                          prev === "biologi" ? null : "biologi"
                        )
                      }
                      className="w-full px-5 py-3.5 flex items-center justify-between gap-2 text-left hover:bg-slate-50 transition-colors"
                    >
                      <span className="font-bold text-sm text-[#047857]">
                        Biologi — Pertumbuhan Kecambah Kacang Hijau (1 Minggu)
                      </span>
                      <span className="text-xs font-bold text-[#64748b]">
                        {openEnrich === "biologi" ? "Tutup ▲" : "Buka ▼"}
                      </span>
                    </button>
                    {openEnrich === "biologi" ? (
                      <div className="px-5 pb-4 text-xs sm:text-sm text-[#1e293b] space-y-2 leading-relaxed">
                        <p>
                          Amati dan ukur tinggi batang kecambah biji kacang hijau
                          setiap hari selama <strong>1 minggu (7 hari)</strong>{" "}
                          pada 3 perlakuan intensitas cahaya:
                        </p>
                        <ul className="list-disc list-inside space-y-1">
                          <li>
                            <strong>Tertutup (gelap):</strong> tanpa sinar matahari langsung.
                          </li>
                          <li>
                            <strong>Naungan:</strong> cahaya teduh / tidak langsung.
                          </li>
                          <li>
                            <strong>Sinar matahari penuh:</strong> cahaya langsung terbuka.
                          </li>
                        </ul>
                        <p className="text-[#64748b]">
                          Ukur dengan ketelitian penggaris (0,1 cm), jaga volume
                          air kontrol tetap sama, dan catat seluruh data dengan jujur.
                        </p>
                      </div>
                    ) : null}
                  </div>

                  {/* Kimia */}
                  <div>
                    <button
                      type="button"
                      aria-expanded={openEnrich === "kimia"}
                      onClick={() =>
                        setOpenEnrich((prev) => (prev === "kimia" ? null : "kimia"))
                      }
                      className="w-full px-5 py-3.5 flex items-center justify-between gap-2 text-left hover:bg-slate-50 transition-colors"
                    >
                      <span className="font-bold text-sm text-[#0e7490]">
                        Kimia — Kalorimeter Pelarutan NaCl (Q = m·c·ΔT)
                      </span>
                      <span className="text-xs font-bold text-[#64748b]">
                        {openEnrich === "kimia" ? "Tutup ▲" : "Buka ▼"}
                      </span>
                    </button>
                    {openEnrich === "kimia" ? (
                      <div className="px-5 pb-4 text-xs sm:text-sm text-[#1e293b] space-y-2 leading-relaxed">
                        <p>
                          Ukur perubahan suhu pelarutan garam dapur (NaCl) dalam{" "}
                          <strong>500 mL air</strong> dengan variasi massa{" "}
                          <strong>5 g, 10 g, 15 g, dan 20 g</strong> menggunakan
                          termometer dan neraca digital.
                        </p>
                        <div className="rounded-lg bg-[#f8fafc] border border-slate-200 px-3.5 py-2 font-mono text-xs font-bold text-[#0f2942]">
                          Q = m · c · ΔT &nbsp;|&nbsp; c_air = 4,2 J/g°C &nbsp;|&nbsp; ΔH°s = +3,9 kJ/mol
                        </div>
                        <p className="text-[#64748b]">
                          Catat suhu awal (T₁) dan suhu akhir (T₂) apa adanya
                          untuk menganalisis sifat endoterm proses pelarutan.
                        </p>
                      </div>
                    ) : null}
                  </div>
                </div>
              </section>
            </div>
          ) : null}

          <div className="space-y-3">
            {chapterId !== "pengukuran" ? (
              <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
                <p className="text-xs sm:text-sm text-[#475569]">
                  Ingin mengerjakan versi lembar kerja kertas atau mengumpulkan
                  PDF?
                </p>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0f2942] hover:bg-[#091b2d] text-white text-xs sm:text-sm font-bold transition-colors shrink-0"
                >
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
                    <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                    <rect width="12" height="8" x="6" y="14" />
                  </svg>
                  <span>Cetak LKPD (PDF)</span>
                </button>
              </div>
            ) : null}

            <QuizEngine
              subjectSlug={subjectSlug}
              grade={grade}
              chapterId={chapterId}
              chapterTitle={moduleData.title}
              questions={moduleData.quiz}
              onBestScoreChange={(score) => setBestQuizScore(score)}
            />
          </div>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs print-panel">
            <label
              htmlFor={`commitment-${chapterId}`}
              className="block text-base font-bold text-[#0f2942]"
            >
              Refleksi Diri &amp; Komitmen
            </label>
            {moduleData.reflectionPrompts?.length ? (
              <ul className="mt-2 list-disc list-inside text-xs sm:text-sm text-[#64748b] space-y-1">
                {moduleData.reflectionPrompts.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            ) : null}
            <textarea
              id={`commitment-${chapterId}`}
              rows={4}
              value={commitment}
              onChange={(e) => handleSaveText("commitment", e.target.value)}
              placeholder="Hal penting yang saya pelajari dan komitmen aksi saya adalah ..."
              className="mt-3 w-full rounded-lg border border-slate-300 bg-[#f8fafc] p-3 text-sm text-[#1e293b] focus:outline-none focus:border-[#0e7490] focus:ring-2 focus:ring-[#0e7490]/20"
            />
            {savedNotice ? (
              <p className="mt-1.5 text-xs text-[#047857] font-medium">
                {savedNotice}
              </p>
            ) : null}
          </section>
        </div>

        {/* Navigasi Sebelumnya / Selanjutnya */}
        <nav
          aria-label="Navigasi antar tab bab"
          className="no-print flex items-center justify-between gap-3 pt-6 mt-6 border-t border-slate-200"
        >
          {prevTab ? (
            <button
              type="button"
              onClick={() => goToTab(prevTab.id)}
              className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:border-[#0f2942] text-[#0f2942] text-sm font-semibold transition-colors"
            >
              &larr; {prevTab.label}
            </button>
          ) : (
            <Link
              href={`/modul/${subjectSlug}/${grade}`}
              className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:border-[#0f2942] text-[#0f2942] text-sm font-semibold transition-colors"
            >
              &larr; Daftar Bab
            </Link>
          )}

          {nextTab ? (
            <button
              type="button"
              onClick={() => goToTab(nextTab.id)}
              className="px-4 py-2.5 rounded-xl bg-[#0e7490] hover:bg-[#0b5d73] text-white text-sm font-semibold transition-colors"
            >
              {nextTab.label} &rarr;
            </button>
          ) : (
            <Link
              href={`/modul/${subjectSlug}/${grade}`}
              className="px-4 py-2.5 rounded-xl bg-[#047857] hover:bg-emerald-800 text-white text-sm font-semibold transition-colors"
            >
              Selesai · Kembali ke Mapel
            </Link>
          )}
        </nav>

        {moduleData.sourceCredit ? (
          <p className="text-[11px] text-[#64748b] pt-4">
            Rujukan: {moduleData.sourceCredit}
          </p>
        ) : null}
      </div>
    </div>
  );
}
