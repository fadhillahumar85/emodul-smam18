import { notFound } from "next/navigation";
import {
  SubjectChapterBrowser,
  type SpotlightChapterItem,
} from "@/components/ChapterSpotlight";
import PhysicsHero, { type HeroChapterChip } from "@/components/PhysicsHero";
import TeacherRoster from "@/components/TeacherRoster";
import {
  getModulesBySubject,
  getSubject,
  getSubjects,
  getTeachersBySlugs,
} from "@/lib/contentRepository";
import { getObjectiveText } from "@/lib/format";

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

  const chapterItems: SpotlightChapterItem[] = modules.map((mod) => {
    const essayCount = mod.quiz.filter((q) => q.type === "essay").length;
    const pgCount = mod.quiz.length - essayCount;
    return {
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
      pgCount,
      essayCount,
      searchText: [
        `bab ${mod.order}`,
        mod.title,
        mod.subtitle,
        mod.ayat.ref,
        ...mod.objectives.map(getObjectiveText),
        ...mod.conceptSections.map((s) => s.heading ?? s.title ?? ""),
        ...mod.conceptSections.map((s) => s.summary ?? ""),
      ]
        .join(" ")
        .toLowerCase(),
    };
  });

  const isFisikaKelas10 = entry.slug === "fisika" && entry.grade === "kelas-10";

  const shortHeroTitles: Record<string, string> = {
    pengukuran: "Pengukuran",
    "gerak-dan-gaya": "Gerak & Gaya",
    "kekekalan-mekanika": "Energi & Momentum",
    "energi-dan-iklim": "Energi & Iklim",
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
        eyebrow={`${entry.phase.toUpperCase()} · ${modules.length} BAB ESENSIAL · SMA MUHAMMADIYAH 18 JAKARTA`}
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
        {/* Daftar Bab dengan Pencarian, Filter Semester & Indikator Progres di Kartu */}
        <section
          id="daftar-bab"
          aria-labelledby="catalog-heading"
          className="space-y-5 scroll-mt-20"
        >
          <div className="space-y-1">
            <h2
              id="catalog-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#071627]"
            >
              {isFisikaKelas10
                ? `Daftar Bab Fisika Kelas X (${modules.length} Bab · 2 Semester)`
                : `Daftar Bab ${entry.gradeLabel}`}
            </h2>
            <p className="text-sm sm:text-base text-[#475569]">
              Pilih bab untuk membuka materi, simulasi virtual lab, dan LKPD.
            </p>
          </div>

          <SubjectChapterBrowser chapters={chapterItems} />
        </section>

        {/* Guru Mata Pelajaran */}
        <div id="guru-mapel" className="scroll-mt-24">
          <TeacherRoster teachers={teachers} heading="Guru Mata Pelajaran" />
        </div>
      </div>
    </div>
  );
}
