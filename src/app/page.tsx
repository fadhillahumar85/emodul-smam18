import Link from "next/link";
import DashboardProgressPanel, {
  type ProgressChapterItem,
} from "@/components/DashboardProgressPanel";
import type { CatalogChapterRef } from "@/components/ModuleCatalog";
import {
  ArrowDownIcon,
  ArrowRightIcon,
  BookOpenIcon,
  ClipboardCheckIcon,
  LightbulbIcon,
  ShieldCheckIcon,
  SlidersIcon,
  SparklesIcon,
} from "@/components/PortalIcons";
import SchoolPortalHomeClient from "@/components/SchoolPortalHomeClient";
import { getModulesBySubject, getSubjects } from "@/lib/contentRepository";
import type { SubjectGroup } from "@/types/emodul";

const GRADE_LEVELS = [
  {
    grade: "Kelas X",
    phase: "Fase E",
    accent: "border-t-[#0F766E]",
    badge: "bg-teal-50 text-[#0F766E] border-teal-200",
    desc: "Penguatan fondasi seluruh mata pelajaran umum, literasi, numerasi, dan karakter.",
  },
  {
    grade: "Kelas XI",
    phase: "Fase F",
    accent: "border-t-[#0284C7]",
    badge: "bg-sky-50 text-[#0284C7] border-sky-200",
    desc: "Pendalaman rumpun minat, penalaran kritis, riset kecil, dan pengembangan karya lintas mapel.",
  },
  {
    grade: "Kelas XII",
    phase: "Fase F",
    accent: "border-t-[#D99B26]",
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    desc: "Pemantapan kompetensi akhir, latihan asesmen menyeluruh, dan kesiapan studi lanjut/karier.",
  },
];

const KOLB_STEPS = [
  {
    num: "01",
    title: "Pemantik Nyata",
    en: "Concrete Experience",
    desc: "Studi kasus sehari-hari, bacaan otentik, fenomena sosial, atau persoalan kontekstual.",
    icon: LightbulbIcon,
    accent: "from-amber-400/20 to-amber-500/5 border-amber-400/25 text-amber-300",
    glow: "hover:border-amber-400/50 hover:shadow-[0_12px_36px_-12px_rgba(245,158,11,0.28)]",
  },
  {
    num: "02",
    title: "Eksplorasi Interaktif",
    en: "Reflective Observation",
    desc: "Bedah sumber, diskusi data, aktivitas digital, atau simulasi terbimbing.",
    icon: SlidersIcon,
    accent: "from-teal-400/20 to-teal-500/5 border-teal-400/25 text-teal-300",
    glow: "hover:border-teal-400/50 hover:shadow-[0_12px_36px_-12px_rgba(20,184,166,0.3)]",
  },
  {
    num: "03",
    title: "Konsep & Pemahaman",
    en: "Abstract Conceptualization",
    desc: "Intisari materi, pelurusan salah kaprah, contoh bertahap, dan media ajar.",
    icon: BookOpenIcon,
    accent: "from-sky-400/20 to-sky-500/5 border-sky-400/25 text-sky-300",
    glow: "hover:border-sky-400/50 hover:shadow-[0_12px_36px_-12px_rgba(56,189,248,0.28)]",
  },
  {
    num: "04",
    title: "Evaluasi & Karya",
    en: "Active Experimentation",
    desc: "Latihan soal berumpan balik, LKPD cetak rapi, proyek bermakna, dan refleksi.",
    icon: ClipboardCheckIcon,
    accent:
      "from-emerald-400/20 to-emerald-500/5 border-emerald-400/25 text-emerald-300",
    glow: "hover:border-emerald-400/50 hover:shadow-[0_12px_36px_-12px_rgba(16,185,129,0.28)]",
  },
];

export default async function HomePage() {
  const subjects = await getSubjects();
  const activeSubjects = subjects.filter((s) => s.status === "active");

  const activeModuleEntries = await Promise.all(
    activeSubjects.map(async (subj) => {
      const mods = await getModulesBySubject(subj.slug, subj.grade);
      return { subject: subj, modules: mods };
    })
  );

  const groupCounts: Record<SubjectGroup, number> = {
    mipa: 0,
    bahasa: 0,
    ips: 0,
    pai: 0,
  };
  for (const subj of subjects) {
    if (subj.group && subj.group in groupCounts) {
      groupCounts[subj.group] += 1;
    }
  }

  const chaptersBySubject: Record<string, CatalogChapterRef[]> = {};
  const progressChapters: ProgressChapterItem[] = [];

  for (const { subject, modules } of activeModuleEntries) {
    chaptersBySubject[subject.slug] = modules.map((mod) => ({
      id: mod.id,
      subjectSlug: mod.subjectSlug,
      grade: mod.grade,
      searchText: [
        mod.title,
        mod.subtitle,
        ...mod.objectives,
        ...mod.conceptSections.map((s) => s.heading ?? s.title ?? ""),
      ]
        .join(" ")
        .toLowerCase(),
    }));

    for (const mod of modules) {
      progressChapters.push({
        id: mod.id,
        subjectSlug: mod.subjectSlug,
        subjectName: subject.name,
        grade: mod.grade,
        order: mod.order,
        title: mod.title,
        semester: mod.semester,
      });
    }
  }

  return (
    <div className="w-full">
      {/* 1 & 2. Hero Arsitektural Sekolah + Katalog 12 Mapel Setara */}
      <SchoolPortalHomeClient
        subjects={subjects}
        groupCounts={groupCounts}
        chaptersBySubject={chaptersBySubject}
      />

      {/* 3. Pilih Jenjang Kelas (#jenjang) — Netral Lintas Semua Mapel */}
      <section
        id="jenjang"
        aria-labelledby="jenjang-heading"
        className="scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0F766E]">
              Struktur Pembelajaran
            </p>
            <h2
              id="jenjang-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#071627] mt-1"
            >
              Pilih Jenjang Kelas
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#64748b]">
            Seluruh jenjang dirancang selaras dengan capaian fase sekolah.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {GRADE_LEVELS.map((item) => (
            <article
              key={item.grade}
              className={`h-full flex flex-col justify-between gap-5 rounded-3xl border border-slate-200/80 border-t-4 ${item.accent} bg-white p-6 shadow-[0_4px_24px_-8px_rgba(15,23,42,0.08)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300`}
            >
              <div className="space-y-3">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${item.badge}`}
                >
                  {item.phase}
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#071627]">
                  {item.grade}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {item.desc}
                </p>
              </div>
              <Link
                href="/#katalog"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F766E] hover:text-[#0D9488] group"
              >
                <span>Lihat Daftar Mapel</span>
                <ArrowRightIcon className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* 4. Aktivitas Belajar Terakhir (Generik & Dinamis) */}
      <div className="py-4 sm:py-6">
        <DashboardProgressPanel
          chapters={progressChapters}
          heading="Aktivitas Belajar Terakhir"
          variant="strip"
        />
      </div>

      {/* 5. Model Pembelajaran Sekolah — 4 Tahap Experiential Learning */}
      <section
        aria-labelledby="kolb-showcase-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12"
      >
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B2239] via-[#0d2b3e] to-[#0F333E] p-6 sm:p-8 md:p-10 text-white shadow-[0_24px_60px_-24px_rgba(7,22,39,0.55)] border border-white/10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-teal-400/12 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-amber-400/10 blur-3xl"
          />

          <div className="relative z-10 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-300 inline-flex items-center gap-1.5">
                  <SparklesIcon className="w-4 h-4" />
                  <span>Model Pembelajaran Sekolah</span>
                </p>
                <h2
                  id="kolb-showcase-heading"
                  className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white"
                >
                  4 Tahap Experiential Learning
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Alur belajar seragam untuk{" "}
                  <strong className="text-white">
                    Sains, Matematika, Bahasa, IPS, maupun PAI
                  </strong>{" "}
                  agar setiap bab berangkat dari konteks nyata dan bermuara pada
                  karya bermakna.
                </p>
              </div>
              <span className="self-start md:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full backdrop-blur-md bg-white/10 border border-white/15 text-xs font-semibold text-teal-200 whitespace-nowrap">
                <ShieldCheckIcon className="w-4 h-4 text-emerald-300" />
                <span>Standar Baku SMAM 18</span>
              </span>
            </div>

            <div className="relative grid grid-cols-1 lg:grid-cols-4 gap-4 lg:gap-5">
              <div
                aria-hidden="true"
                className="hidden lg:block absolute top-11 left-[12%] right-[12%] h-px bg-gradient-to-r from-amber-300/35 via-teal-300/45 to-emerald-300/35"
              />

              {KOLB_STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.num}
                    className="flex flex-col items-stretch h-full"
                  >
                    <article
                      className={`group relative h-full flex flex-col justify-between overflow-hidden rounded-2xl backdrop-blur-md bg-white/[0.06] border border-white/12 p-5 transition-all duration-300 hover:-translate-y-1 ${step.glow}`}
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none select-none font-mono font-black text-6xl text-white/[0.06] absolute -bottom-3 right-3 leading-none"
                      >
                        {step.num}
                      </span>

                      <div className="relative z-10 space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`w-12 h-12 rounded-2xl bg-gradient-to-br border flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 ${step.accent}`}
                          >
                            <Icon className="w-6 h-6" />
                          </span>
                          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-white/10 text-white/85 border border-white/10">
                            {step.num}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-lg font-extrabold text-white leading-snug">
                            {step.title}
                          </h3>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-200/90 mt-0.5">
                            {step.en}
                          </p>
                          <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                            {step.desc}
                          </p>
                        </div>
                      </div>
                    </article>

                    {index < KOLB_STEPS.length - 1 ? (
                      <div
                        aria-hidden="true"
                        className="lg:hidden flex justify-center py-2 text-teal-300/60"
                      >
                        <ArrowDownIcon className="w-4 h-4" />
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Banner Kolaborasi Guru (Umum Lintas Seluruh Mapel) */}
      <section
        aria-labelledby="teacher-cta-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-4"
      >
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0B2239] via-[#0f2c44] to-[#132f3a] border border-[#D99B26]/35 p-6 sm:p-8 md:p-10 text-white shadow-[0_18px_48px_-20px_rgba(7,22,39,0.45)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -bottom-16 w-64 h-64 rounded-full bg-[#D99B26]/12 blur-3xl"
          />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2.5 min-w-0">
              <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-amber-300">
                Untuk Bapak &amp; Ibu Guru SMA Muhammadiyah 18 Jakarta
              </p>
              <h2
                id="teacher-cta-heading"
                className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white leading-tight"
              >
                Wujudkan E-Modul Interaktif Mata Pelajaran Anda di Portal Ini
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Gunakan kerangka baku 4 tahap SMAM 18 Jakarta dengan struktur
                data terstandar, media ajar mandiri yang ringan, serta tampilan
                rapi di ponsel siswa maupun proyektor kelas.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/panduan-guru"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:brightness-110 text-white text-sm font-bold transition-all shadow-md ring-1 ring-teal-300/25"
              >
                <span>Buka Panduan Guru</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
              <Link
                href="/studio"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl backdrop-blur-md bg-white/10 hover:bg-white/18 border border-[#D99B26]/45 text-amber-100 text-sm font-semibold transition-all"
              >
                <span>Pratinjau Studio (v2.0)</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
