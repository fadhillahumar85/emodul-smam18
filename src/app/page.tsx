import Link from "next/link";
import DashboardProgressPanel, {
  type ProgressChapterItem,
} from "@/components/DashboardProgressPanel";
import ModuleCatalog, {
  type CatalogChapterItem,
} from "@/components/ModuleCatalog";
import PhysicsHero from "@/components/PhysicsHero";
import { getModulesBySubject, getSubjects } from "@/lib/contentRepository";

const KOLB_STAGES = [
  {
    num: "01",
    title: "Fenomena",
    en: "Concrete Experience",
    desc: "Mulai dari kasus nyata yang dekat dengan kehidupan siswa beserta pertanyaan pemantik.",
    accent: "border-t-[#d97706]",
  },
  {
    num: "02",
    title: "Virtual Lab",
    en: "Reflective Observation",
    desc: "Eksplorasi simulasi SVG/Canvas ringan, catat pengamatan apa adanya dengan jujur.",
    accent: "border-t-[#0e7490]",
  },
  {
    num: "03",
    title: "Konsep",
    en: "Abstract Conceptualization",
    desc: "Ringkasan materi akurat, pelurusan miskonsepsi, contoh hitungan rapi, PPT & video.",
    accent: "border-t-[#0f2942]",
  },
  {
    num: "04",
    title: "Aksi & Evaluasi",
    en: "Active Experimentation",
    desc: "Proyek nyata, kuis interaktif berumpan balik, refleksi diri, dan salin rekap nilai.",
    accent: "border-t-[#047857]",
  },
];

export default async function HomePage() {
  const [subjects, fisikaModules] = await Promise.all([
    getSubjects(),
    getModulesBySubject("fisika", "kelas-10"),
  ]);

  const upcomingSubjects = subjects.filter((s) => s.slug !== "fisika");

  const progressChapters: ProgressChapterItem[] = fisikaModules.map((mod) => ({
    id: mod.id,
    subjectSlug: mod.subjectSlug,
    grade: mod.grade,
    order: mod.order,
    title: mod.title,
    semester: mod.semester,
  }));

  const catalogChapters: CatalogChapterItem[] = fisikaModules.map((mod) => ({
    id: mod.id,
    subjectSlug: mod.subjectSlug,
    grade: mod.grade,
    semester: mod.semester,
    order: mod.order,
    title: mod.title,
    subtitle: mod.subtitle,
    coverImage: mod.coverImage,
    ayatRef: mod.ayat.ref,
    objectivesCount: mod.objectives.length,
    phenomenaCount: mod.phenomena.length,
    quizCount: mod.quiz.length,
    searchText: [
      `bab ${mod.order}`,
      mod.title,
      mod.subtitle,
      mod.ayat.ref,
      ...mod.objectives,
      ...mod.conceptSections.map((s) => s.heading ?? s.title ?? ""),
      ...mod.conceptSections.map((s) => s.summary ?? ""),
    ]
      .join(" ")
      .toLowerCase(),
  }));

  return (
    <div className="w-full">
      {/* Full-width Cinematic Hero */}
      <PhysicsHero
        backgroundImage="/media/fisika/kelas-10/hero-fisika-x.webp"
        eyebrow="SMA Muhammadiyah 18 Jakarta · School of Champion"
        titleTop="FISIKA"
        titleBottom="SMA KELAS X"
        topicBadge="Pengukuran dalam Kerja Ilmiah • Energi Terbarukan • Pemanasan Global"
        description={`Portal e-modul Fisika SMA Muhammadiyah 18 Jakarta. Saat ini tersedia ${fisikaModules.length} bab interaktif Kelas X (Fase E) dengan alur Experiential Learning, Virtual Lab SVG/Canvas, serta penguatan nilai ISMUBA dan antikorupsi.`}
        primaryCtaLabel="Mulai Belajar →"
        primaryCtaHref="/modul/fisika/kelas-10"
        secondaryCtaLabel="Panduan Guru"
        secondaryCtaHref="/panduan-guru"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12 sm:space-y-14">
        {/* Dashboard Progres Belajar Interaktif */}
        <DashboardProgressPanel
          chapters={progressChapters}
          subjectSlug="fisika"
          grade="kelas-10"
          heading="Progres Belajar Fisika Kelas X"
        />

        {/* Rak Tingkat Kelas + Pencarian Cepat + Filter Semester + Kartu Bab */}
        <section
          id="rak-kelas"
          aria-labelledby="chapters-heading"
          className="space-y-6 scroll-mt-24"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#0e7490]">
                Portal Fisika · SMA Muhammadiyah 18 Jakarta
              </p>
              <h2
                id="chapters-heading"
                className="text-2xl sm:text-3xl font-extrabold text-[#0f2942] mt-1"
              >
                Rak Kelas &amp; Daftar Bab
              </h2>
            </div>
            <Link
              href="/modul/fisika/kelas-10"
              className="text-sm font-semibold text-[#0e7490] hover:text-[#0b5d73] hover:underline shrink-0"
            >
              Buka halaman Kelas X &rarr;
            </Link>
          </div>

          <ModuleCatalog
            chapters={catalogChapters}
            showGradeTabs={true}
            groupBySemester={false}
            columns={3}
          />
        </section>

        {/* Ringkasan 4 Tahap Kolb */}
        <section aria-labelledby="kolb-heading" className="space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#0e7490]">
              Kerangka Pedagogis
            </p>
            <h2
              id="kolb-heading"
              className="text-2xl font-extrabold text-[#0f2942] mt-1"
            >
              Empat Tahap Experiential Learning (David Kolb)
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {KOLB_STAGES.map((stage) => (
              <article
                key={stage.num}
                className={`h-full flex flex-col rounded-2xl border border-slate-200 border-t-4 ${stage.accent} bg-white p-5 shadow-xs hover:shadow-md transition-shadow`}
              >
                <span className="font-mono text-xs font-bold text-[#64748b]">
                  {stage.num}
                </span>
                <h3 className="mt-1 text-lg font-bold text-[#0f2942]">
                  {stage.title}
                </h3>
                <p className="text-xs font-medium text-[#0e7490]">{stage.en}</p>
                <p className="mt-2.5 text-sm text-[#64748b] leading-relaxed">
                  {stage.desc}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Roadmap Lintas Mapel & Ajakan untuk Guru */}
        {upcomingSubjects.length > 0 ? (
          <section
            aria-labelledby="roadmap-mapel-heading"
            className="space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#0e7490]">
                  Visi Jangka Panjang Sekolah
                </p>
                <h2
                  id="roadmap-mapel-heading"
                  className="text-xl sm:text-2xl font-extrabold text-[#0f2942] mt-1"
                >
                  Ruang Bersama Lintas Mata Pelajaran
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#64748b]">
                Fisika Kelas X menjadi contoh baku bagi mapel lain.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {upcomingSubjects.map((subject) => (
                <article
                  key={`${subject.slug}-${subject.grade}`}
                  className="h-full flex flex-col justify-between gap-4 rounded-2xl border border-dashed border-slate-300 bg-white/90 p-5"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-[#0f2942]">
                        {subject.gradeLabel} &bull; {subject.phase}
                      </span>
                      <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-amber-50 text-[#d97706] border border-amber-200">
                        Segera Hadir
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#0f2942]">
                      {subject.name}
                    </h3>
                    <p className="text-sm text-[#64748b] leading-relaxed">
                      {subject.description}
                    </p>
                  </div>
                  <Link
                    href="/panduan-guru"
                    className="inline-flex items-center text-xs sm:text-sm font-semibold text-[#0e7490] hover:underline"
                  >
                    Pelajari panduan penyusunan &rarr;
                  </Link>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {/* Ajakan untuk Guru */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs">
          <div className="max-w-2xl min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-[#d97706]">
              Untuk Bapak &amp; Ibu Guru SMAM 18 Jakarta
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-[#0f2942]">
              Siap Menambahkan E-Modul Mata Pelajaran Lain?
            </h2>
            <p className="mt-2 text-sm text-[#64748b] leading-relaxed">
              Pelajari standar penempatan media mandiri (hemat kuota Vercel
              lewat server media sekolah), daftar periksa mutu e-modul sekolah,
              dan aturan sitasi sumber tepercaya sebelum menyusun bab baru.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/panduan-guru"
              className="px-4 py-2.5 rounded-xl bg-[#0f2942] hover:bg-[#091b2d] text-white text-sm font-semibold transition-colors"
            >
              Buka Panduan Guru
            </Link>
            <Link
              href="/studio"
              className="px-4 py-2.5 rounded-xl border border-slate-300 bg-[#f8fafc] hover:border-[#d97706] text-[#0f2942] text-sm font-semibold transition-colors"
            >
              Studio (v2.0)
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
