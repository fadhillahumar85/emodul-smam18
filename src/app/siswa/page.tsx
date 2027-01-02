import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ProgressChapterItem } from "@/components/DashboardProgressPanel";
import type { CatalogChapterRef } from "@/components/ModuleCatalog";
import StudentDashboardClient from "@/components/StudentDashboardClient";
import { getModulesBySubject, getSubjects } from "@/lib/contentRepository";
import { getObjectiveText } from "@/lib/format";
import {
  STUDENT_COOKIE,
  verifyStudentToken,
} from "@/lib/portalSessionCookie";

// Next.js 16 (cacheComponents: true): pengganti `dynamic = "force-dynamic"`
// agar route langsung dievaluasi per-request tanpa fallback shell
export const instant = false;

export const metadata: Metadata = {
  title: "Ruang Belajar Siswa",
  description:
    "Daftar mata pelajaran sesuai jenjang kelas siswa SMA Muhammadiyah 18 Jakarta.",
};

export default async function StudentPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(STUDENT_COOKIE)?.value;
  const session = await verifyStudentToken(token);

  if (!session) {
    redirect("/");
  }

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
        ...mod.objectives.map(getObjectiveText),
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
    <StudentDashboardClient
      studentName={session.name}
      grade={session.grade}
      subjects={subjects}
      chaptersBySubject={chaptersBySubject}
      progressChapters={progressChapters}
    />
  );
}
