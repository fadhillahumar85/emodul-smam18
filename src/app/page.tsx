import Link from "next/link";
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12">
      {/* Hero Portal */}
      <section className="rounded-3xl bg-[#0f2942] text-white p-6 sm:p-10 lg:p-12 relative overflow-hidden shadow-md">
        <div
          aria-hidden="true"
          className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-[#0e7490]/25 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="absolute -left-10 -bottom-20 w-56 h-56 rounded-full bg-[#d97706]/15 blur-2xl"
        />

        <div className="relative max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-cyan-200">
            <span className="w-2 h-2 rounded-full bg-[#d97706]" />
            <span>SMA Muhammadiyah 18 Jakarta · School of Champion</span>
          </div>

          <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
            Portal E-Modul Interaktif Lintas Mata Pelajaran
          </h1>

          <p className="mt-4 text-sm sm:text-base lg:text-lg text-slate-200 leading-relaxed max-w-2xl">
            Belajar dari fenomena nyata dan nalar ilmiah menggunakan alur{" "}
            <strong className="text-white">Experiential Learning</strong>,{" "}
            simulasi ringan berbasis SVG/Canvas, serta penguatan karakter
            ISMUBA dan nilai antikorupsi.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/modul/fisika/kelas-10"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0e7490] hover:bg-[#0b5d73] text-white text-sm sm:text-base font-semibold transition-colors shadow-sm"
            >
              <span>Buka Fisika Kelas X</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
            <Link
              href="/panduan-guru"
              className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm sm:text-base font-semibold transition-colors"
            >
              Panduan Guru
            </Link>
          </div>

          <div className="mt-8 pt-6 border-t border-white/15 grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-2xl font-extrabold text-white">
                {activeCount}
              </p>
              <p className="text-xs text-slate-300 mt-0.5">
                Mapel Aktif (Etalase)
              </p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-white">
                {fisikaModules.length}
              </p>
              <p className="text-xs text-slate-300 mt-0.5">
                Bab Fisika Kelas X
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="text-2xl font-extrabold text-[#d97706]">4 Tahap</p>
              <p className="text-xs text-slate-300 mt-0.5">
                Experiential Learning Kolb
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Daftar Mata Pelajaran */}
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

        <div className="grid gap-5 md:grid-cols-3">
          {subjects.map((subject) => {
            const isActive = subject.status === "active";
            return (
              <article
                key={`${subject.slug}-${subject.grade}`}
                className={`rounded-2xl border p-6 flex flex-col justify-between transition-all ${
                  isActive
                    ? "bg-white border-[#0e7490]/40 shadow-sm hover:shadow-md"
                    : "bg-white/70 border-dashed border-slate-300"
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-[#0f2942]">
                      {subject.gradeLabel} · {subject.phase}
                    </span>
                    {isActive ? (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-[#047857] border border-emerald-200">
                        Aktif
                      </span>
                    ) : (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-[#d97706] border border-amber-200">
                        Segera Hadir
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 text-xl font-bold text-[#0f2942]">
                    {subject.name}
                  </h3>
                  <p className="mt-2 text-sm text-[#64748b] leading-relaxed">
                    {subject.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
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
              className={`rounded-2xl border border-slate-200 border-t-4 ${stage.accent} bg-white p-5 shadow-xs`}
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
  );
}
