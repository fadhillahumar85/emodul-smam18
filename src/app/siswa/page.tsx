import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import type { ProgressChapterItem } from "@/components/DashboardProgressPanel";
import type { CatalogChapterRef } from "@/components/ModuleCatalog";
import StudentDashboardClient from "@/components/StudentDashboardClient";
import { getModulesBySubject, getSubjects } from "@/lib/contentRepository";
import { PORTAL_COOKIE, verifySession } from "@/lib/portalAuth";

export const metadata: Metadata = {
  title: "Ruang Belajar Siswa",
  description:
    "Daftar mata pelajaran sesuai jenjang kelas siswa SMA Muhammadiyah 18 Jakarta.",
};

async function StudentDashboardLoader() {
  const cookieStore = await cookies();
  const token = cookieStore.get(PORTAL_COOKIE)?.value;
  const session = await verifySession(token);

  if (!session || session.role !== "student" || !session.grade) {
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

export default function StudentPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100svh] flex items-center justify-center bg-slate-50 text-sm font-semibold text-slate-500">
          Memuat ruang belajar siswa...
        </div>
      }
    >
      <StudentDashboardLoader />
    </Suspense>
  );
}
