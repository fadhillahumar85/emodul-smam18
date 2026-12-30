import Link from "next/link";
import ModuleProgressBadge from "@/components/ModuleProgressBadge";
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
  const subjects = await getSubjects();
  const activeCount = subjects.filter((s) => s.status === "active").length;
  const fisikaModules = await getModulesBySubject("fisika", "kelas-10");

  return (
    <div className="w-full">
      {/* Full-width Cinematic Hero */}
      <PhysicsHero
        backgroundImage="/media/fisika/kelas-10/hero-fisika-x.webp"
        eyebrow="SMA Muhammadiyah 18 Jakarta · School of Champion"
        titleTop="FISIKA"
        titleBottom="SMA KELAS X"
        topicBadge="Pengukuran dalam Kerja Ilmiah • Energi Terbarukan • Pemanasan Global"
        description={`Portal e-modul interaktif lintas mata pelajaran. Saat ini ${activeCount} mapel aktif (${fisikaModules.length} bab Fisika Kelas X) dengan alur Experiential Learning, Virtual Lab ringan, serta penguatan nilai ISMUBA dan antikorupsi.`}
        primaryCtaLabel="Mulai Belajar →"
        primaryCtaHref="/modul/fisika/kelas-10"
        secondaryCtaLabel="Panduan Guru"
        secondaryCtaHref="/panduan-guru"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-14">
        {/* Bab Unggulan Fisika Kelas X (Kartu Bergambar) */}
        <section aria-labelledby="chapters-heading" className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#0e7490]">
                Etalase Fisika Kelas X · Fase E
              </p>
              <h2
                id="chapters-heading"
                className="text-2xl sm:text-3xl font-extrabold text-[#0f2942] mt-1"
              >
                Jelajahi 3 Bab Interaktif
              </h2>
            </div>
            <Link
              href="/modul/fisika/kelas-10"
              className="text-sm font-semibold text-[#0e7490] hover:text-[#0b5d73] hover:underline"
            >
              Lihat semua di halaman mapel &rarr;
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {fisikaModules.map((mod) => (
              <Link
                key={mod.id}
                href={`/modul/${mod.subjectSlug}/${mod.grade}/${mod.id}`}
                className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-lg hover:border-[#0e7490]/50 transition-all duration-300 flex flex-col"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0f2942]">
                  {mod.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={mod.coverImage}
                      alt={mod.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  ) : null}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#071829]/70 via-transparent to-[#071829]/25"
                  />
                  <span className="absolute top-3 left-3 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#0f2942]/85 backdrop-blur-sm text-white border border-white/15">
                    Semester {mod.semester === 1 ? "Ganjil" : "Genap"}
                  </span>
                  <span className="absolute bottom-3 left-3 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#0e7490]/90 text-white">
                    Bab {mod.order} · {mod.ayat.ref}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#0f2942] group-hover:text-[#0e7490] transition-colors leading-snug">
                      {mod.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#64748b] leading-relaxed line-clamp-2">
                      {mod.subtitle}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <ModuleProgressBadge
                      subjectSlug={mod.subjectSlug}
                      grade={mod.grade}
                      chapterId={mod.id}
                    />
                    <span className="text-xs font-bold text-[#0e7490] group-hover:translate-x-0.5 transition-transform">
                      Buka &rarr;
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Daftar Mata Pelajaran (Visi Multi-Mapel) */}
        <section aria-labelledby="subjects-heading" className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#0e7490]">
                Katalog E-Modul
              </p>
              <h2
                id="subjects-heading"
                className="text-2xl font-extrabold text-[#0f2942] mt-1"
              >
                Mata Pelajaran &amp; Visi Multi-Mapel
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#64748b]">
              Fisika Kelas X (Fase E) menjadi contoh baku untuk guru mapel lain.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {subjects.map((subject) => {
              const isActive = subject.status === "active";
              return (
                <article
                  key={`${subject.slug}-${subject.grade}`}
                  className={`group rounded-2xl border overflow-hidden flex flex-col justify-between transition-all duration-300 ${
                    isActive
                      ? "bg-white border-[#0e7490]/35 shadow-sm hover:shadow-lg"
                      : "bg-white/85 border-dashed border-slate-300"
                  }`}
                >
                  <div>
                    {/* Header gambar atau blueprint vektor untuk teaser */}
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-gradient-to-br from-[#0f2942] to-[#0e7490]">
                      {subject.coverImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={subject.coverImage}
                          alt={`${subject.name} ${subject.gradeLabel}`}
                          loading="lazy"
                          className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center relative bg-gradient-to-br from-slate-100 to-slate-200/80">
                          <svg
                            viewBox="0 0 240 135"
                            className="w-full h-full opacity-35 text-[#0f2942]"
                            fill="none"
                            aria-hidden="true"
                          >
                            <defs>
                              <pattern
                                id={`grid-${subject.slug}`}
                                width="24"
                                height="24"
                                patternUnits="userSpaceOnUse"
                              >
                                <path
                                  d="M 24 0 L 0 0 0 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="0.6"
                                />
                              </pattern>
                            </defs>
                            <rect
                              width="240"
                              height="135"
                              fill={`url(#grid-${subject.slug})`}
                            />
                            <circle
                              cx="120"
                              cy="68"
                              r="34"
                              stroke="#0e7490"
                              strokeWidth="1.5"
                              strokeDasharray="4 4"
                            />
                          </svg>
                          <span className="absolute text-xs font-bold uppercase tracking-widest text-[#0f2942]/65 bg-white/80 px-3 py-1 rounded-full border border-slate-300">
                            Segera Hadir
                          </span>
                        </div>
                      )}
                      <div className="absolute top-3 left-3">
                        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#0f2942]/85 backdrop-blur-sm text-white">
                          {subject.gradeLabel} · {subject.phase}
                        </span>
                      </div>
                      <div className="absolute top-3 right-3">
                        {isActive ? (
                          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#047857] text-white shadow-xs">
                            Aktif
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#d97706] text-white shadow-xs">
                            Segera
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-5 sm:p-6">
                      <h3 className="text-xl font-bold text-[#0f2942]">
                        {subject.name}
                      </h3>
                      <p className="mt-2 text-sm text-[#64748b] leading-relaxed">
                        {subject.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 sm:px-6 pb-5 pt-4 border-t border-slate-100">
                    {isActive ? (
                      <Link
                        href={`/modul/${subject.slug}/${subject.grade}`}
                        className="inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0e7490] hover:bg-[#0b5d73] text-white text-sm font-semibold transition-colors"
                      >
                        <span>Lihat {fisikaModules.length} Bab</span>
                        <span aria-hidden="true">&rarr;</span>
                      </Link>
                    ) : (
                      <Link
                        href="/panduan-guru"
                        className="inline-flex w-full items-center justify-center px-4 py-2.5 rounded-xl border border-slate-300 bg-[#f8fafc] hover:border-[#0f2942] text-[#0f2942] text-sm font-semibold transition-colors"
                      >
                        Lihat Cara Bergabung
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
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
                className={`rounded-2xl border border-slate-200 border-t-4 ${stage.accent} bg-white p-5 shadow-xs hover:shadow-md transition-shadow`}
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

        {/* Ajakan untuk Guru */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#d97706]">
              Untuk Bapak &amp; Ibu Guru SMAM 18 Jakarta
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-[#0f2942]">
              Siap Menambahkan E-Modul Mata Pelajaran Lain?
            </h2>
            <p className="mt-2 text-sm text-[#64748b] leading-relaxed">
              Pelajari standar pembagian media hibrida (hemat kuota Vercel &amp;
              Google Drive), daftar periksa mutu e-modul sekolah, dan aturan
              sitasi sumber tepercaya sebelum menyusun bab baru.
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
              Pratinjau Studio
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
