import { notFound } from "next/navigation";
import ChapterShell from "@/components/ChapterShell";
import {
  getAllModules,
  getModule,
  getSubject,
  getTeachersBySlugs,
} from "@/lib/contentRepository";

export async function generateStaticParams() {
  const modules = await getAllModules();
  return modules.map((mod) => ({
    subject: mod.subjectSlug,
    grade: mod.grade,
    chapterId: mod.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string; grade: string; chapterId: string }>;
}) {
  const { subject, grade, chapterId } = await params;
  const mod = await getModule(subject, grade, chapterId);
  if (!mod) {
    return { title: "Bab Tidak Ditemukan" };
  }
  return {
    title: `${mod.title} — ${subject.toUpperCase()}`,
    description: mod.subtitle,
  };
}

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ subject: string; grade: string; chapterId: string }>;
}) {
  const { subject, grade, chapterId } = await params;
  const [mod, subjectEntry] = await Promise.all([
    getModule(subject, grade, chapterId),
    getSubject(subject, grade),
  ]);

  if (!mod) {
    notFound();
  }

  const teachers = await getTeachersBySlugs(mod.teacherSlugs);

  return (
    <ChapterShell
      moduleData={mod}
      teachers={teachers}
      subjectName={subjectEntry?.name ?? subject}
      gradeLabel={subjectEntry?.gradeLabel ?? grade}
    />
  );
}
