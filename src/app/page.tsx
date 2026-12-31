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

  const aboutSection = (
    <section
      id="tentang"
      aria-labelledby="tentang-heading"
      className="scroll-mt-20 bg-gradient-to-b from-slate-50 via-[#EEF3F9]/70 to-slate-50 border-y border-slate-200/80 py-12 md:py-16"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#B88928]">
              Tentang E-Modul
            </p>
            <h2
              id="tentang-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B2545] mt-1 leading-tight"
            >
              Dirancang khusus untuk ritme belajar SMAM 18 Jakarta.
            </h2>
          </div>

          <div className="lg:col-span-7">
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
              Platform ini menyatukan seluruh mata pelajaran SMA Muhammadiyah 18
              Jakarta dalam satu ruang belajar digital yang rapi, terstruktur,
              ringan, dan bebas distraksi. Setiap siswa dapat belajar dengan
              nyaman dari ponsel maupun laptop tanpa harus berpindah-pindah tautan
              yang terpencar.
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {ABOUT_PILLARS.map((pillar) => (
            <article
              key={pillar.num}
              className="h-full bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-[0_8px_24px_-12px_rgba(11,37,69,0.08)] hover:shadow-[0_14px_28px_-12px_rgba(11,37,69,0.14)] transition-all"
            >
              <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0B2545] to-[#123A6B] text-[#F5D37A] ring-2 ring-[#D4A33A]/25 flex items-center justify-center font-extrabold text-sm shadow-sm">
                {pillar.num}
              </span>
              <h3 className="text-base sm:text-lg font-extrabold text-[#0B2545] tracking-tight mt-4">
                {pillar.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mt-1.5">
                {pillar.desc}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-6 bg-white border border-slate-200/80 rounded-2xl p-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold text-[#0B2545]">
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
  );

  return (
    <div className="w-full">
      <SchoolPortalHomeClient
        subjects={subjects}
        chaptersBySubject={chaptersBySubject}
        progressChapters={progressChapters}
        aboutSection={aboutSection}
      />
    </div>
  );
}
