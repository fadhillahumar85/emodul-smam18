import Link from "next/link";
import type { ProgressChapterItem } from "@/components/DashboardProgressPanel";
import type { CatalogChapterRef } from "@/components/ModuleCatalog";
import SchoolPortalHomeClient from "@/components/SchoolPortalHomeClient";
import { getModulesBySubject, getSubjects } from "@/lib/contentRepository";

const ABOUT_PILLARS = [
  {
    num: "01",
    title: "Satu Alur Lintas Mapel",
    desc: "Setiap modul mengikuti empat tahap Experiential Learning (Pemantik, Eksplorasi, Konsep, Evaluasi) agar ritme belajar konsisten dari Kelas X hingga XII.",
  },
  {
    num: "02",
    title: "Interaktif & Siap Cetak",
    desc: "Nyaman dibaca di layar sekaligus tetap rapi saat dicetak menjadi lembar kerja dan bahan diskusi di kelas.",
  },
  {
    num: "03",
    title: "Mandiri & Bebas Distraksi",
    desc: "Platform milik sekolah sendiri tanpa iklan maupun gangguan visual, dengan progres belajar tersimpan langsung di perangkat siswa.",
  },
];

const GRADE_LEVELS = [
  {
    label: "Kelas X · Fase E",
    desc: "Pondasi literasi, numerasi, dan materi umum.",
  },
  {
    label: "Kelas XI · Fase F",
    desc: "Pendalaman minat, penalaran, dan karya lintas mapel.",
  },
  {
    label: "Kelas XII · Fase F",
    desc: "Pemantapan akhir dan kesiapan studi lanjut.",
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

      {/* Seksi Latar Belakang & Ciri Khas (#tentang) */}
      <section
        id="tentang"
        aria-labelledby="tentang-heading"
        className="scroll-mt-20 border-t border-slate-200/80 py-20 max-w-6xl mx-auto px-5 sm:px-8"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
          <div className="md:col-span-4">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#B8933F] font-semibold">
              Tentang E-Modul
            </p>
            <h2
              id="tentang-heading"
              className="font-serif text-2xl sm:text-3xl tracking-tight text-[#0E1726] mt-2 leading-snug font-normal"
            >
              Dirancang sebagai ruang belajar tenang satu sekolah.
            </h2>
          </div>

          <div className="md:col-span-8 flex items-end">
            <p className="text-base text-[#526071] leading-relaxed max-w-2xl">
              Portal ini lahir dari kebutuhan SMA Muhammadiyah 18 Jakarta akan
              satu ruang belajar digital yang rapi, seragam, dan ringan diakses
              di ponsel maupun laptop. Seluruh mata pelajaran disusun di bawah
              satu standar agar siswa fokus memahami konsep tanpa tenggelam
              dalam tumpukan berkas dan tautan yang terpencar.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-200/75 mt-14 pt-10 grid grid-cols-1 md:grid-cols-3 gap-10">
          {ABOUT_PILLARS.map((pillar) => (
            <div key={pillar.num} className="space-y-2.5">
              <p className="font-serif text-xs tracking-[0.18em] text-[#B8933F]">
                {pillar.num}
              </p>
              <h3 className="text-base font-semibold text-[#0E1726] tracking-tight">
                {pillar.title}
              </h3>
              <p className="text-sm text-[#526071] leading-relaxed">
                {pillar.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Seksi Jenjang & Guru (#jenjang) */}
      <section
        id="jenjang"
        aria-labelledby="jenjang-heading"
        className="scroll-mt-20 border-t border-slate-200/80 py-20 max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-2 gap-14"
      >
        <div>
          <p
            id="jenjang-heading"
            className="text-[11px] uppercase tracking-[0.2em] text-[#B8933F] font-semibold mb-4"
          >
            Jenjang
          </p>
          <div className="border-t border-slate-200/75">
            {GRADE_LEVELS.map((level) => (
              <Link
                key={level.label}
                href="/#katalog"
                className="group block py-5 border-b border-slate-200/75 transition-colors"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="text-base font-semibold text-[#0E1726] group-hover:text-[#0E3156] transition-colors">
                    {level.label}
                  </span>
                  <span className="text-sm text-slate-400 group-hover:text-[#0E3156] transition-colors shrink-0">
                    &rarr;
                  </span>
                </div>
                <p className="text-sm text-[#526071] mt-1">{level.desc}</p>
              </Link>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#B8933F] font-semibold">
              Untuk Bapak &amp; Ibu Guru
            </p>
            <p className="text-xs font-medium tracking-wide text-[#0E3156]">
              01 Pemantik &middot; 02 Eksplorasi &middot; 03 Konsep &middot; 04
              Evaluasi
            </p>
            <p className="text-sm sm:text-base text-[#526071] leading-relaxed">
              Seluruh guru mata pelajaran dapat menambahkan modul berstandar
              seragam di portal ini agar pengalaman belajar siswa tetap utuh.
              Ikuti panduan penulisan ringkas dan aturan media mandiri yang
              telah disiapkan sekolah.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2">
            <Link
              href="/panduan-guru"
              className="text-sm font-semibold text-[#0E3156] hover:text-[#0A233E] transition-colors"
            >
              Buka Panduan Guru &rarr;
            </Link>
            <Link
              href="/studio"
              className="text-sm font-medium text-[#526071] hover:text-[#0E3156] transition-colors"
            >
              Pratinjau Studio
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
