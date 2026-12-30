"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import LabRenderer from "@/components/labs/LabRenderer";
import MediaSlot from "@/components/MediaSlot";
import QuizEngine from "@/components/QuizEngine";
import TeacherRoster from "@/components/TeacherRoster";
import {
  readChapterProgress,
  writeChapterProgress,
} from "@/lib/safeStorage";
import type { ModuleData, TeacherProfile } from "@/types/emodul";

interface ChapterShellProps {
  moduleData: ModuleData;
  teachers: TeacherProfile[];
  subjectName: string;
  gradeLabel: string;
}

const TABS = [
  { id: "beranda", label: "Beranda Bab", short: "Beranda", stage: "Pengantar" },
  {
    id: "fenomena",
    label: "1. Fenomena",
    short: "Fenomena",
    stage: "Concrete Experience",
  },
  {
    id: "lab",
    label: "2. Virtual Lab",
    short: "Lab",
    stage: "Reflective Observation",
  },
  {
    id: "konsep",
    label: "3. Konsep",
    short: "Konsep",
    stage: "Abstract Conceptualization",
  },
  {
    id: "evaluasi",
    label: "4. Aksi & Evaluasi",
    short: "Evaluasi",
    stage: "Active Experimentation",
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

  const { subjectSlug, grade, id: chapterId } = moduleData;

  useEffect(() => {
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header cetak LKPD */}
      <div className="print-only border-b-2 border-black pb-3 mb-4">
        <p className="text-xs font-semibold uppercase">
          SMA Muhammadiyah 18 Jakarta · {subjectName} {gradeLabel}
        </p>
        <h1 className="text-xl font-bold mt-1">{moduleData.title}</h1>
        <p className="text-xs mt-1">
          Nama: __________________________ &nbsp; Kelas: _________ &nbsp;
          Tanggal: ______________
        </p>
      </div>

      {/* Breadcrumb & Hero Bab */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#64748b]">
        <div className="flex flex-wrap items-center gap-1.5">
          <Link href="/" className="hover:text-[#0e7490]">
            Portal
          </Link>
          <span>/</span>
          <Link
            href={`/modul/${subjectSlug}/${grade}`}
            className="hover:text-[#0e7490]"
          >
            {subjectName} {gradeLabel}
          </Link>
          <span>/</span>
          <span className="font-semibold text-[#0f2942]">
            {moduleData.title}
          </span>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:border-[#0f2942] text-[#0f2942] text-xs font-semibold transition-colors"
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
          <span>Cetak LKPD</span>
        </button>
      </div>

      <section className="no-print rounded-2xl bg-[#0f2942] text-white p-5 sm:p-7 shadow-sm">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="px-2.5 py-1 rounded-full bg-[#0e7490]">
            Semester {moduleData.semester === 1 ? "Ganjil (1)" : "Genap (2)"}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-white/15">
            Bab {moduleData.order} · {gradeLabel}
          </span>
          {bestQuizScore !== null ? (
            <span className="px-2.5 py-1 rounded-full bg-[#047857]">
              Skor Kuis Terbaik: {bestQuizScore}
            </span>
          ) : null}
        </div>
        <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
          {moduleData.title}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-200 max-w-3xl">
          {moduleData.subtitle}
        </p>

        {/* Progress Bar */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs text-slate-300 mb-1.5">
            <span>Progres belajar bab ini</span>
            <span className="font-semibold text-white">
              {visitedTabs.length}/{TABS.length} tab ({progressPercent}%)
            </span>
          </div>
          <div className="h-2 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0e7490] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Navigasi 5 Tab Experiential Learning */}
      <div
        role="tablist"
        aria-label="Alur Experiential Learning"
        className="no-print flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0"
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
              className={`shrink-0 px-3.5 py-2.5 rounded-xl border text-left transition-colors ${
                isActive
                  ? "bg-[#0e7490] border-[#0e7490] text-white shadow-xs"
                  : "bg-white border-slate-200 text-[#1e293b] hover:border-[#0e7490]"
              }`}
            >
              <span className="flex items-center gap-1.5 text-xs sm:text-sm font-bold whitespace-nowrap">
                {isVisited && !isActive ? (
                  <span
                    className="w-2 h-2 rounded-full bg-[#047857]"
                    aria-hidden="true"
                  />
                ) : null}
                <span>{tab.label}</span>
              </span>
              <span
                className={`block text-[10px] mt-0.5 whitespace-nowrap ${
                  isActive ? "text-cyan-100" : "text-[#64748b]"
                }`}
              >
                {tab.stage}
              </span>
            </button>
          );
        })}
      </div>

      {/* KONTEN TAB 0: BERANDA BAB */}
      <div className={activeTab === "beranda" ? "space-y-6" : "hidden print:block print:space-y-4"}>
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
                <span className="text-xs font-bold text-[#0e7490]">
                  Tahap {i + 1}
                </span>
                <p className="font-bold text-[#0f2942] mt-1">{step.short}</p>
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
              {moduleData.misconceptions.map((m) => (
                <article
                  key={m.id}
                  className="rounded-lg bg-white border border-amber-200 p-4 text-sm"
                >
                  <p className="text-xs font-bold uppercase text-[#dc2626]">
                    Miskonsepsi
                  </p>
                  <p className="mt-1 text-[#1e293b]">{m.myth}</p>
                  <p className="mt-3 text-xs font-bold uppercase text-[#047857]">
                    Konsep Benar
                  </p>
                  <p className="mt-1 font-medium text-[#0f2942]">{m.truth}</p>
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

        <TeacherRoster teachers={teachers} heading="Guru Pengampu Bab Ini" compact />
      </div>

      {/* KONTEN TAB 1: FENOMENA */}
      <div className={activeTab === "fenomena" ? "space-y-6" : "hidden print:block print:space-y-4 print:mt-6"}>
        <div className="grid gap-4 md:grid-cols-2">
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
      <div className={activeTab === "lab" ? "space-y-6" : "hidden print:block print:space-y-4 print:mt-6"}>
        <LabRenderer labConfig={moduleData.labConfig} />
      </div>

      {/* KONTEN TAB 3: KONSEP */}
      <div className={activeTab === "konsep" ? "space-y-6" : "hidden print:block print:space-y-4 print:mt-6"}>
        <div className="space-y-4">
          {moduleData.conceptSections.map((sec) => (
            <article
              key={sec.id}
              className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs print-panel"
            >
              <h2 className="text-lg font-bold text-[#0f2942]">{sec.title}</h2>
              <p className="mt-2 text-sm text-[#1e293b] leading-relaxed">
                {sec.summary}
              </p>
              {sec.keyPoints?.length ? (
                <ul className="mt-3 space-y-1.5 text-sm text-[#1e293b]">
                  {sec.keyPoints.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#0e7490] shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {sec.formulaNote ? (
                <div className="mt-4 inline-block rounded-lg bg-[#f8fafc] border border-slate-200 px-3.5 py-2 font-mono text-xs sm:text-sm font-semibold text-[#0f2942]">
                  {sec.formulaNote}
                </div>
              ) : null}
              {sec.sourceNote ? (
                <p className="mt-3 text-[11px] text-[#64748b]">
                  Catatan: {sec.sourceNote}
                </p>
              ) : null}
            </article>
          ))}
        </div>

        {/* Contoh Soal Bertahap */}
        {moduleData.workedExamples.length > 0 ? (
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-[#0f2942]">
              Contoh Soal Bertahap
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {moduleData.workedExamples.map((ex, idx) => (
                <article
                  key={ex.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs print-panel"
                >
                  <p className="text-xs font-bold uppercase text-[#0e7490]">
                    Contoh {idx + 1}
                  </p>
                  <h3 className="font-bold text-[#0f2942] mt-1">{ex.title}</h3>
                  <p className="text-sm text-[#1e293b] mt-2 leading-relaxed">
                    {ex.problem}
                  </p>
                  <div className="mt-3 text-xs sm:text-sm space-y-2">
                    <p className="font-semibold text-[#0f2942]">Diketahui:</p>
                    <ul className="list-disc list-inside text-[#64748b] space-y-0.5">
                      {ex.given.map((g) => (
                        <li key={g}>{g}</li>
                      ))}
                    </ul>
                    <p className="font-semibold text-[#0f2942] pt-1">Langkah:</p>
                    <ol className="list-decimal list-inside text-[#1e293b] space-y-1">
                      {ex.steps.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ol>
                  </div>
                  <div className="mt-3 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs sm:text-sm font-semibold text-[#047857]">
                    Hasil: {ex.answer}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {/* Media PPT & Video */}
        {moduleData.media.length > 0 ? (
          <section className="no-print space-y-4">
            <h2 className="text-lg font-bold text-[#0f2942]">
              Salindia (PPT) &amp; Video Pembelajaran
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {moduleData.media.map((asset) => (
                <MediaSlot key={asset.id} asset={asset} />
              ))}
            </div>
          </section>
        ) : null}
      </div>

      {/* KONTEN TAB 4: AKSI & EVALUASI */}
      <div className={activeTab === "evaluasi" ? "space-y-6" : "hidden print:block print:space-y-4 print:mt-6"}>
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

        <div className="no-print">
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
        className="no-print flex items-center justify-between gap-3 pt-4 border-t border-slate-200"
      >
        {prevTab ? (
          <button
            type="button"
            onClick={() => goToTab(prevTab.id)}
            className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:border-[#0f2942] text-[#0f2942] text-sm font-semibold transition-colors"
          >
            &larr; {prevTab.label}
          </button>
        ) : (
          <Link
            href={`/modul/${subjectSlug}/${grade}`}
            className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:border-[#0f2942] text-[#0f2942] text-sm font-semibold transition-colors"
          >
            &larr; Daftar Bab
          </Link>
        )}

        {nextTab ? (
          <button
            type="button"
            onClick={() => goToTab(nextTab.id)}
            className="px-4 py-2.5 rounded-lg bg-[#0e7490] hover:bg-[#0b5d73] text-white text-sm font-semibold transition-colors"
          >
            {nextTab.label} &rarr;
          </button>
        ) : (
          <Link
            href={`/modul/${subjectSlug}/${grade}`}
            className="px-4 py-2.5 rounded-lg bg-[#047857] hover:bg-emerald-800 text-white text-sm font-semibold transition-colors"
          >
            Selesai · Kembali ke Mapel
          </Link>
        )}
      </nav>

      {moduleData.sourceCredit ? (
        <p className="text-[11px] text-[#64748b] pt-2">
          Rujukan: {moduleData.sourceCredit}
        </p>
      ) : null}
    </div>
  );
}
