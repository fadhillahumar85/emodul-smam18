import Link from "next/link";
import { notFound } from "next/navigation";
import ModuleProgressBadge from "@/components/ModuleProgressBadge";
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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs sm:text-sm text-[#64748b] flex items-center gap-1.5">
        <Link href="/" className="hover:text-[#0e7490]">
          Portal
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#0f2942]">
          {entry.name} {entry.gradeLabel}
        </span>
      </nav>

      {/* Header Mapel */}
      <section className="rounded-2xl bg-[#0f2942] text-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="px-2.5 py-1 rounded-full bg-[#0e7490]">
            {entry.gradeLabel} · {entry.phase}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-white/15">
            {modules.length} Bab Tersedia
          </span>
        </div>
        <h1 className="mt-3 text-2xl sm:text-4xl font-extrabold tracking-tight">
          {entry.name}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-200 max-w-3xl leading-relaxed">
          {entry.description}
        </p>
      </section>

      {/* Semester Ganjil & Genap */}
      {[
        { label: "Semester Ganjil (1)", items: sem1 },
        { label: "Semester Genap (2)", items: sem2 },
      ].map((group) => (
        <section key={group.label} className="space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2">
            <h2 className="text-xl font-bold text-[#0f2942]">{group.label}</h2>
            <span className="text-xs font-semibold text-[#64748b]">
              {group.items.length} bab
            </span>
          </div>

          {group.items.length === 0 ? (
            <p className="text-sm text-[#64748b] italic">
              Belum ada bab pada semester ini.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {group.items.map((mod) => (
                <article
                  key={mod.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs hover:border-[#0e7490] transition-colors flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#0e7490]">
                        Bab {mod.order} · {mod.ayat.ref}
                      </span>
                      <ModuleProgressBadge
                        subjectSlug={mod.subjectSlug}
                        grade={mod.grade}
                        chapterId={mod.id}
                      />
                    </div>
                    <h3 className="mt-2.5 text-lg sm:text-xl font-bold text-[#0f2942] leading-snug">
                      {mod.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#64748b] leading-relaxed">
                      {mod.subtitle}
                    </p>
                    <p className="mt-3 text-xs text-[#1e293b]">
                      <span className="font-semibold text-[#047857]">
                        {mod.objectives.length} TP
                      </span>{" "}
                      · {mod.phenomena.length} fenomena · {mod.quiz.length} soal
                      kuis
                    </p>
                  </div>

                  <Link
                    href={`/modul/${mod.subjectSlug}/${mod.grade}/${mod.id}`}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0e7490] hover:bg-[#0b5d73] text-white text-sm font-semibold transition-colors"
                  >
                    <span>Buka Bab</span>
                    <span aria-hidden="true">&rarr;</span>
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>
      ))}

      {/* Profil Guru Serumpun */}
      <TeacherRoster teachers={teachers} heading="Tim Guru Serumpun" />
    </div>
  );
}
