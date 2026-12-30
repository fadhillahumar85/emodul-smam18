import Link from "next/link";
import { notFound } from "next/navigation";
import ModuleProgressBadge from "@/components/ModuleProgressBadge";
import PhysicsHero from "@/components/PhysicsHero";
import TeacherRoster from "@/components/TeacherRoster";
import {
  getModulesBySubject,
  getSubject,
  getSubjects,
  getTeachersBySlugs,
} from "@/lib/contentRepository";

export async function generateStaticParams() {
  const subjects = await getSubjects();
  return subjects
    .filter((s) => s.status === "active")
    .map((s) => ({
      subject: s.slug,
      grade: s.grade,
    }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string; grade: string }>;
}) {
  const { subject, grade } = await params;
  const entry = await getSubject(subject, grade);
  if (!entry) {
    return { title: "Mata Pelajaran Tidak Ditemukan" };
  }
  return {
    title: `${entry.name} ${entry.gradeLabel} (${entry.phase})`,
    description: entry.description,
  };
}

export default async function SubjectPage({
  params,
}: {
  params: Promise<{ subject: string; grade: string }>;
}) {
  const { subject, grade } = await params;
  const entry = await getSubject(subject, grade);
  if (!entry) {
    notFound();
  }

  const [modules, teachers] = await Promise.all([
    getModulesBySubject(subject, grade),
    getTeachersBySlugs(entry.teacherSlugs),
  ]);

  const sem1 = modules.filter((m) => m.semester === 1);
  const sem2 = modules.filter((m) => m.semester === 2);
  const firstChapter = modules[0];

  return (
    <div className="w-full">
      {/* Full-width Hero Banner */}
      <PhysicsHero
        backgroundImage={
          entry.coverImage ?? "/media/fisika/kelas-10/hero-fisika-x.webp"
        }
        eyebrow={`${entry.gradeLabel} · ${entry.phase} · ${modules.length} Bab Tersedia`}
        titleTop={entry.slug === "fisika" ? "FISIKA" : entry.name.toUpperCase()}
        titleBottom={`SMA ${entry.gradeLabel.toUpperCase()}`}
        topicBadge="Pengukuran dalam Kerja Ilmiah • Energi Terbarukan • Pemanasan Global"
        description={entry.description}
        primaryCtaLabel={firstChapter ? "Mulai Belajar →" : "Lihat Daftar Bab"}
        primaryCtaHref={
          firstChapter
            ? `/modul/${firstChapter.subjectSlug}/${firstChapter.grade}/${firstChapter.id}`
            : "#daftar-bab"
        }
        secondaryCtaLabel="Panduan Guru"
        secondaryCtaHref="/panduan-guru"
      />

      <div
        id="daftar-bab"
        className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-10 scroll-mt-20"
      >
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="text-xs sm:text-sm text-[#64748b] flex items-center gap-1.5"
        >
          <Link href="/" className="hover:text-[#0e7490]">
            Portal
          </Link>
          <span>/</span>
          <span className="font-semibold text-[#0f2942]">
            {entry.name} {entry.gradeLabel}
          </span>
        </nav>

        {/* Semester Ganjil & Genap */}
        {[
          { label: "Semester Ganjil (1)", badge: "Semester Ganjil", items: sem1 },
          { label: "Semester Genap (2)", badge: "Semester Genap", items: sem2 },
        ].map((group) => (
          <section key={group.label} className="space-y-5">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0f2942]">
                {group.label}
              </h2>
              <span className="text-xs font-semibold text-[#64748b] bg-white border border-slate-200 px-3 py-1 rounded-full">
                {group.items.length} bab
              </span>
            </div>

            {group.items.length === 0 ? (
              <p className="text-sm text-[#64748b] italic">
                Belum ada bab pada semester ini.
              </p>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {group.items.map((mod) => (
                  <article
                    key={mod.id}
                    className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-lg hover:border-[#0e7490]/50 transition-all duration-300 flex flex-col justify-between"
                  >
                    <div>
                      <Link
                        href={`/modul/${mod.subjectSlug}/${mod.grade}/${mod.id}`}
                        className="block relative aspect-[16/9] w-full overflow-hidden bg-[#0f2942]"
                      >
                        {mod.coverImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={mod.coverImage}
                            alt={mod.title}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-[#0f2942] to-[#0e7490]" />
                        )}
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#071829]/75 via-[#071829]/10 to-[#071829]/25"
                        />
                        <span className="absolute top-3 left-3 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#0f2942]/85 backdrop-blur-sm text-white border border-white/15">
                          {group.badge}
                        </span>
                        <span className="absolute bottom-3 left-3 text-xs font-bold px-2.5 py-1 rounded-full bg-[#0e7490]/90 text-white">
                          Bab {mod.order} · {mod.ayat.ref}
                        </span>
                      </Link>

                      <div className="p-5 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                          <span className="text-xs font-semibold text-[#047857]">
                            {mod.objectives.length} TP · {mod.phenomena.length}{" "}
                            fenomena · {mod.quiz.length} soal kuis
                          </span>
                          <ModuleProgressBadge
                            subjectSlug={mod.subjectSlug}
                            grade={mod.grade}
                            chapterId={mod.id}
                          />
                        </div>

                        <h3 className="text-lg sm:text-xl font-bold text-[#0f2942] leading-snug group-hover:text-[#0e7490] transition-colors">
                          {mod.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-[#64748b] leading-relaxed">
                          {mod.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 sm:px-6 pb-5 sm:pb-6">
                      <Link
                        href={`/modul/${mod.subjectSlug}/${mod.grade}/${mod.id}`}
                        className="inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0e7490] hover:bg-[#0b5d73] text-white text-sm font-semibold transition-colors"
                      >
                        <span>Buka Bab</span>
                        <span aria-hidden="true">&rarr;</span>
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        ))}

        {/* Profil Guru Serumpun */}
        <div id="tim-guru" className="scroll-mt-24">
          <TeacherRoster teachers={teachers} heading="Tim Guru Serumpun" />
        </div>
      </div>
    </div>
  );
}
