import Link from "next/link";
import { notFound } from "next/navigation";
import {
  SubjectChapterBrowser,
  type SpotlightChapterItem,
} from "@/components/ChapterSpotlight";
import DashboardProgressPanel, {
  type ProgressChapterItem,
} from "@/components/DashboardProgressPanel";
import PhysicsHero, { type HeroChapterChip } from "@/components/PhysicsHero";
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

  const firstChapter = modules[0];

  const progressChapters: ProgressChapterItem[] = modules.map((mod) => ({
    id: mod.id,
    subjectSlug: mod.subjectSlug,
    grade: mod.grade,
    order: mod.order,
    title: mod.title,
    semester: mod.semester,
  }));

  const chapterItems: SpotlightChapterItem[] = modules.map((mod) => ({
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

  const isFisikaKelas10 = entry.slug === "fisika" && entry.grade === "kelas-10";

  const shortHeroTitles: Record<string, string> = {
    pengukuran: "Pengukuran dalam Kerja Ilmiah",
    "energi-terbarukan": "Energi Terbarukan",
    "pemanasan-global": "Pemanasan Global",
  };

  const heroChapterChips: HeroChapterChip[] = modules.map((mod) => ({
    orderLabel: String(mod.order).padStart(2, "0"),
    title:
      isFisikaKelas10 && shortHeroTitles[mod.id]
        ? shortHeroTitles[mod.id]
        : mod.title,
    href: `/modul/${mod.subjectSlug}/${mod.grade}/${mod.id}`,
  }));

  return (
    <div className="w-full">
      {/* Full-width Hero Banner */}
      <PhysicsHero
        backgroundImage={
          entry.coverImage ?? "/media/fisika/kelas-10/hero-fisika-x.webp"
        }
        eyebrow={`${entry.phase.toUpperCase()} · SEMESTER GANJIL · SMA MUHAMMADIYAH 18 JAKARTA`}
        title={`${entry.name} ${entry.gradeLabel}`}
        subtitle={
          isFisikaKelas10
            ? "Sains, Energi & Masa Depan Bumi"
            : `${entry.phase} · ${entry.groupLabel ?? "Kurikulum Merdeka"}`
        }
        chapters={heroChapterChips}
        description={
          isFisikaKelas10
            ? "Dari ketelitian sebuah alat ukur, inovasi energi bersih, hingga ikhtiar menjaga keseimbangan iklim bumi—dipelajari lewat fenomena nyata, simulasi interaktif, dan latihan bernalar."
            : entry.description
        }
        primaryCtaLabel={
          firstChapter
            ? isFisikaKelas10
              ? "Buka Bab 1: Pengukuran →"
              : `Buka Bab 1: ${firstChapter.title} →`
            : "Lihat Daftar Bab"
        }
        primaryCtaHref={
          firstChapter
            ? `/modul/${firstChapter.subjectSlug}/${firstChapter.grade}/${firstChapter.id}`
            : "#daftar-bab"
        }
        secondaryCtaLabel="Lihat Daftar Bab"
        secondaryCtaHref="#daftar-bab"
        teacherCtaLabel="Panduan Guru"
        teacherCtaHref="/panduan-guru"
      />

      <div
        id="daftar-bab"
        className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-10 scroll-mt-20"
      >
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="text-xs sm:text-sm text-[#64748b] flex flex-wrap items-center gap-1.5"
        >
          <Link href="/" className="hover:text-[#0F766E] transition-colors">
            Beranda
          </Link>
          <span>/</span>
          <Link
            href="/#katalog"
            className="hover:text-[#0F766E] transition-colors"
          >
            Katalog Mapel
          </Link>
          <span>/</span>
          <span className="font-semibold text-[#071627]">
            {entry.name} {entry.gradeLabel}
          </span>
        </nav>

        {/* Dashboard Progres Belajar */}
        <DashboardProgressPanel
          chapters={progressChapters}
          subjectSlug={entry.slug}
          grade={entry.grade}
          heading={`Progres Belajar ${entry.name} ${entry.gradeLabel}`}
        />

        {/* Katalog Bab dengan Pencarian, Filter Semester & Progress Bar */}
        <section aria-labelledby="catalog-heading" className="space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0F766E]">
              Daftar Bab Interaktif &bull; {entry.phase}
            </p>
            <h2
              id="catalog-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#071627] mt-1"
            >
              Jelajahi Bab Pembelajaran
            </h2>
          </div>

          <SubjectChapterBrowser chapters={chapterItems} />
        </section>

        {/* Profil Guru Serumpun */}
        <div id="tim-guru" className="scroll-mt-24">
          <TeacherRoster teachers={teachers} heading="Tim Guru Serumpun" />
        </div>
      </div>
    </div>
  );
}
