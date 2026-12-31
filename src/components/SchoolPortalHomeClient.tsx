"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import type { ProgressChapterItem } from "@/components/DashboardProgressPanel";
import ModuleCatalog, {
  type CatalogChapterRef,
} from "@/components/ModuleCatalog";
import SchoolPortalHero from "@/components/SchoolPortalHero";
import {
  clearPortalSession,
  getGradeLabel,
  getPortalSession,
  subscribePortalSession,
  type GradeLevel,
  type PortalSession,
} from "@/lib/portalSession";
import type { SubjectEntry } from "@/types/emodul";

interface SchoolPortalHomeClientProps {
  subjects: SubjectEntry[];
  chaptersBySubject: Record<string, CatalogChapterRef[]>;
  progressChapters: ProgressChapterItem[];
  aboutSection: ReactNode;
}

const GRADE_CARDS: Array<{
  grade: GradeLevel;
  roman: string;
  title: string;
  phase: string;
  barColor: string;
  phaseBadge: string;
  desc: string;
  cta: string;
}> = [
  {
    grade: "10",
    roman: "X",
    title: "Kelas X",
    phase: "Fase E",
    barColor: "bg-[#0B2545]",
    phaseBadge: "bg-[#0B2545]/10 text-[#0B2545]",
    desc: "Penguatan pondasi literasi, numerasi, dan materi umum seluruh mata pelajaran sekolah.",
    cta: "Buka Mapel Kelas X →",
  },
  {
    grade: "11",
    roman: "XI",
    title: "Kelas XI",
    phase: "Fase F",
    barColor: "bg-[#0284C7]",
    phaseBadge: "bg-sky-100 text-sky-800",
    desc: "Pendalaman minat, penalaran kritis, dan pengembangan karya kolaboratif lintas mapel.",
    cta: "Buka Mapel Kelas XI →",
  },
  {
    grade: "12",
    roman: "XII",
    title: "Kelas XII",
    phase: "Fase F",
    barColor: "bg-[#D4A33A]",
    phaseBadge: "bg-amber-100 text-amber-800",
    desc: "Pemantapan kompetensi akhir, latihan asesmen menyeluruh, dan kesiapan studi lanjut.",
    cta: "Buka Mapel Kelas XII →",
  },
];

export default function SchoolPortalHomeClient({
  subjects,
  chaptersBySubject,
  progressChapters,
  aboutSection,
}: SchoolPortalHomeClientProps) {
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>("10");
  const [session, setSession] = useState<PortalSession | null>(null);
  const [gradeNotice, setGradeNotice] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      const active = getPortalSession();
      setSession(active);
      if (active?.role === "student" && active.grade) {
        setSelectedGrade(active.grade);
      }
    };
    const frameId = window.requestAnimationFrame(sync);
    const unsubscribe = subscribePortalSession(sync);
    return () => {
      window.cancelAnimationFrame(frameId);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!gradeNotice) return;
    const timer = window.setTimeout(() => setGradeNotice(null), 5000);
    return () => window.clearTimeout(timer);
  }, [gradeNotice]);

  function handleSelectGrade(grade: GradeLevel) {
    if (session?.role === "student" && session.grade && session.grade !== grade) {
      setGradeNotice(
        `Anda sedang masuk sebagai Siswa ${getGradeLabel(session.grade)}. Untuk melihat ${getGradeLabel(grade)}, silakan ganti kelas melalui halaman Masuk.`
      );
      return;
    }
    setGradeNotice(null);
    setSelectedGrade(grade);
  }

  function handleGradeCardClick(grade: GradeLevel) {
    if (session?.role === "student" && session.grade && session.grade !== grade) {
      setGradeNotice(
        `Anda sedang masuk sebagai Siswa ${getGradeLabel(session.grade)}. Untuk membuka ${getGradeLabel(grade)}, silakan ganti kelas di halaman Masuk.`
      );
      return;
    }
    setGradeNotice(null);
    setSelectedGrade(grade);
    const katalog = document.getElementById("katalog");
    if (katalog) {
      katalog.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleLogout() {
    clearPortalSession();
    setGradeNotice(null);
  }

  return (
    <>
      <SchoolPortalHero progressChapters={progressChapters} />

      <ModuleCatalog
        subjects={subjects}
        chaptersBySubject={chaptersBySubject}
        selectedGrade={selectedGrade}
        onSelectGrade={handleSelectGrade}
        session={session}
        onLogout={handleLogout}
      />

      {aboutSection}

      {/* Seksi Jenjang & Banner Guru (#jenjang) */}
      <section
        id="jenjang"
        aria-labelledby="jenjang-heading"
        className="scroll-mt-20 bg-white py-12 md:py-16"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#B88928]">
                Pilih Jenjang
              </p>
              <h2
                id="jenjang-heading"
                className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B2545] mt-1"
              >
                Struktur Pembelajaran Kelas X &ndash; XII
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500">
              Sedang menampilkan katalog:{" "}
              <strong className="text-[#0B2545]">
                {getGradeLabel(selectedGrade)}
              </strong>
            </p>
          </div>

          {gradeNotice ? (
            <div
              role="status"
              className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-900 flex flex-wrap items-center justify-between gap-2"
            >
              <span>{gradeNotice}</span>
              <Link
                href="/login"
                className="font-bold text-[#0B2545] underline underline-offset-4 shrink-0"
              >
                Ganti Kelas &rarr;
              </Link>
            </div>
          ) : null}

          <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
            {GRADE_CARDS.map((level) => {
              const isSelected = selectedGrade === level.grade;
              const isLockedOther =
                session?.role === "student" &&
                Boolean(session.grade) &&
                session.grade !== level.grade;

              return (
                <button
                  key={level.title}
                  type="button"
                  onClick={() => handleGradeCardClick(level.grade)}
                  className={`relative overflow-hidden text-left bg-white rounded-2xl border h-full flex flex-col transition-all group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2545] ${
                    isSelected
                      ? "border-[#0B2545]/40 shadow-md"
                      : "border-slate-200/90 shadow-sm hover:shadow-lg hover:border-[#0B2545]/30"
                  } ${isLockedOther ? "opacity-75" : ""}`}
                >
                  {/* Bar aksen datar di dalam kartu agar sudut rounded tetap rapi */}
                  <span
                    aria-hidden="true"
                    className={`block h-1 w-full shrink-0 ${level.barColor}`}
                  />

                  <div className="relative p-6 flex flex-col flex-1 w-full">
                    <span
                      aria-hidden="true"
                      className="absolute right-4 top-3 text-7xl font-extrabold text-[#0B2545]/[0.05] leading-none pointer-events-none select-none"
                    >
                      {level.roman}
                    </span>

                    <div className="relative z-10 flex items-center gap-2">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold ${level.phaseBadge}`}
                      >
                        {level.phase}
                      </span>
                      {isSelected ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-slate-100 text-[10.5px] font-bold text-[#0B2545]">
                          Aktif
                        </span>
                      ) : null}
                    </div>

                    <h3 className="relative z-10 text-2xl font-extrabold text-[#0B2545] tracking-tight mt-4">
                      {level.title}
                    </h3>
                    <p className="relative z-10 text-sm text-slate-600 leading-relaxed mt-2">
                      {level.desc}
                    </p>
                    <span className="relative z-10 mt-auto pt-5 text-sm font-bold text-[#0B2545] group-hover:text-[#123A6B] transition-colors inline-flex items-center gap-1.5">
                      <span>{level.cta}</span>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Banner Guru Full-Width Midnight Navy */}
          <div className="mt-12 bg-gradient-to-br from-[#041122] via-[#0B2545] to-[#0C354D] rounded-3xl p-7 sm:p-10 text-white relative overflow-hidden shadow-[0_24px_50px_-18px_rgba(4,17,34,0.5)] border border-white/10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_90%_20%,rgba(14,165,233,0.22),transparent_48%),radial-gradient(circle_at_75%_90%,rgba(212,163,58,0.2),transparent_45%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.06]"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(255,255,255,0.9) 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#F5D37A]">
                  Untuk Bapak &amp; Ibu Guru
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-2 leading-tight">
                  Siap menambahkan e-modul mata pelajaran Anda?
                </h2>
                <p className="text-sm sm:text-base text-slate-200/90 mt-2.5 leading-relaxed">
                  Gunakan standar struktur empat tahap dan panduan media mandiri
                  sekolah agar seluruh mata pelajaran hadir seragam di portal
                  ini.
                </p>
              </div>

              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  href="/panduan-guru"
                  className="inline-flex items-center justify-center bg-gradient-to-r from-[#E0B14A] to-[#C8942A] hover:from-[#F0C04A] hover:to-[#D4A33A] text-[#041122] font-extrabold rounded-full px-6 py-3 text-sm shadow-lg transition-all hover:-translate-y-0.5"
                >
                  Buka Panduan Guru &rarr;
                </Link>
                <Link
                  href="/studio"
                  className="inline-flex items-center justify-center bg-white/10 hover:bg-white/18 backdrop-blur-md border border-white/25 text-white font-semibold rounded-full px-6 py-3 text-sm transition-all"
                >
                  Pratinjau Studio
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
