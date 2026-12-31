import Link from "next/link";
import type { ProgressChapterItem } from "@/components/DashboardProgressPanel";
import type { CatalogChapterRef } from "@/components/ModuleCatalog";
import SchoolPortalHomeClient from "@/components/SchoolPortalHomeClient";
import { getModulesBySubject, getSubjects } from "@/lib/contentRepository";

const ABOUT_PILLARS = [
  {
    num: "01",
    title: "Satu Alur Lintas Mapel",
    desc: "Empat tahap Experiential Learning (Pemantik, Eksplorasi, Konsep, Evaluasi) agar ritme belajar konsisten di Kelas X, XI, dan XII.",
  },
  {
    num: "02",
    title: "Interaktif & Siap Cetak",
    desc: "Nyaman dipelajari lewat layar sekaligus tetap rapi ketika dicetak menjadi lembar kerja dan bahan diskusi kelas.",
  },
  {
    num: "03",
    title: "Mandiri & Bebas Distraksi",
    desc: "Platform resmi sekolah tanpa iklan maupun gangguan visual, dengan progres belajar tersimpan langsung di perangkat siswa.",
  },
];

const FLOW_STEPS = [
  "01 Pemantik",
  "02 Eksplorasi",
  "03 Konsep",
  "04 Evaluasi",
];

const GRADE_LEVELS = [
  {
    roman: "X",
    title: "Kelas X",
    phase: "Fase E",
    accentBorder: "border-t-4 border-t-[#0B2545]",
    phaseBadge: "bg-[#0B2545]/10 text-[#0B2545]",
    desc: "Penguatan pondasi literasi, numerasi, dan materi umum seluruh mata pelajaran sekolah.",
  },
  {
    roman: "XI",
    title: "Kelas XI",
    phase: "Fase F",
    accentBorder: "border-t-4 border-t-[#0284C7]",
    phaseBadge: "bg-sky-100 text-sky-800",
    desc: "Pendalaman minat, penalaran kritis, dan pengembangan karya kolaboratif lintas mapel.",
  },
  {
    roman: "XII",
    title: "Kelas XII",
    phase: "Fase F",
    accentBorder: "border-t-4 border-t-[#D4A33A]",
    phaseBadge: "bg-amber-100 text-amber-800",
    desc: "Pemantapan kompetensi akhir, latihan asesmen menyeluruh, dan kesiapan studi lanjut.",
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
      <SchoolPortalHomeClient
        subjects={subjects}
        chaptersBySubject={chaptersBySubject}
        progressChapters={progressChapters}
      />

      {/* Seksi Tentang E-Modul (#tentang) */}
      <section
        id="tentang"
        aria-labelledby="tentang-heading"
        className="scroll-mt-20 bg-gradient-to-b from-slate-50 via-[#EEF3F9]/70 to-slate-50 border-y border-slate-200/80 py-16 md:py-22"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#B88928]">
                Tentang E-Modul
              </p>
              <h2
                id="tentang-heading"
                className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B2545] mt-1.5 leading-tight"
              >
                Dirancang khusus untuk ritme belajar SMAM 18 Jakarta.
              </h2>
            </div>

            <div className="lg:col-span-7">
              <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
                Platform ini menyatukan seluruh mata pelajaran SMA Muhammadiyah
                18 Jakarta dalam satu ruang belajar digital yang rapi,
                terstruktur, ringan, dan bebas distraksi. Setiap siswa dapat
                belajar dengan nyaman dari ponsel maupun laptop tanpa harus
                berpindah-pindah tautan yang terpencar.
              </p>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {ABOUT_PILLARS.map((pillar) => (
              <article
                key={pillar.num}
                className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-[0_8px_24px_-12px_rgba(11,37,69,0.08)] hover:shadow-[0_16px_32px_-12px_rgba(11,37,69,0.14)] transition-all hover:-translate-y-0.5"
              >
                <span className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#0B2545] to-[#123A6B] text-[#F5D37A] ring-2 ring-[#D4A33A]/25 flex items-center justify-center font-extrabold text-sm shadow-sm">
                  {pillar.num}
                </span>
                <h3 className="text-lg font-extrabold text-[#0B2545] tracking-tight mt-5">
                  {pillar.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mt-2">
                  {pillar.desc}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-8 bg-white border border-slate-200/80 rounded-2xl p-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold text-[#0B2545]">
            <span className="text-[#B88928] font-extrabold uppercase tracking-[0.14em]">
              Standar Alur Modul:
            </span>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              {FLOW_STEPS.map((step, index) => (
                <span key={step} className="inline-flex items-center gap-3">
                  <span>{step}</span>
                  {index < FLOW_STEPS.length - 1 ? (
                    <span aria-hidden="true" className="text-slate-300">
                      &rarr;
                    </span>
                  ) : null}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Seksi Jenjang & Banner Guru (#jenjang) */}
      <section
        id="jenjang"
        aria-labelledby="jenjang-heading"
        className="scroll-mt-20 bg-white py-16 md:py-22"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#B88928]">
              Pilih Jenjang
            </p>
            <h2
              id="jenjang-heading"
              className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B2545] mt-1.5"
            >
              Struktur Pembelajaran Kelas X – XII
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {GRADE_LEVELS.map((level) => (
              <Link
                key={level.title}
                href="/#katalog"
                className={`relative overflow-hidden bg-white rounded-2xl border border-slate-200/90 ${level.accentBorder} p-6 sm:p-7 flex flex-col shadow-sm hover:shadow-[0_16px_34px_-12px_rgba(11,37,69,0.14)] hover:-translate-y-1 transition-all group`}
              >
                <span
                  aria-hidden="true"
                  className="absolute right-4 top-3 text-7xl font-extrabold text-[#0B2545]/[0.05] leading-none pointer-events-none select-none"
                >
                  {level.roman}
                </span>

                <span
                  className={`relative z-10 inline-flex self-start items-center px-3 py-1 rounded-full text-[11px] font-bold ${level.phaseBadge}`}
                >
                  {level.phase}
                </span>
                <h3 className="relative z-10 text-2xl font-extrabold text-[#0B2545] tracking-tight mt-4">
                  {level.title}
                </h3>
                <p className="relative z-10 text-sm text-slate-600 leading-relaxed mt-2">
                  {level.desc}
                </p>
                <span className="relative z-10 mt-auto pt-5 text-sm font-bold text-[#0B2545] group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1.5">
                  <span>Lihat Daftar Mapel</span>
                  <span aria-hidden="true">&rarr;</span>
                </span>
              </Link>
            ))}
          </div>

          {/* Banner Guru Full-Width Midnight Navy */}
          <div className="mt-14 bg-gradient-to-br from-[#041122] via-[#0B2545] to-[#0C354D] rounded-3xl p-8 sm:p-11 text-white relative overflow-hidden shadow-[0_24px_50px_-18px_rgba(4,17,34,0.5)] border border-white/10">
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

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-7">
              <div className="max-w-2xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#F5D37A]">
                  Untuk Bapak &amp; Ibu Guru
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-2 leading-tight">
                  Siap menambahkan e-modul mata pelajaran Anda?
                </h2>
                <p className="text-sm sm:text-base text-slate-200/90 mt-3 leading-relaxed">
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
    </div>
  );
}
