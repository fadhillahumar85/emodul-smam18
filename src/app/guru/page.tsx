import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import type { CatalogChapterRef } from "@/components/ModuleCatalog";
import TeacherDashboardClient from "@/components/TeacherDashboardClient";
import { getModulesBySubject, getSubjects } from "@/lib/contentRepository";
import {
  TEACHER_COOKIE,
  verifyTeacherToken,
} from "@/lib/portalSessionCookie";

export const metadata: Metadata = {
  title: "Panel Guru & Admin",
  description:
    "Panel pengajar dan admin portal e-modul SMA Muhammadiyah 18 Jakarta.",
};

async function TeacherDashboardLoader() {
  // Verifikasi sesi guru 100% lokal via HMAC Web Crypto (nol round-trip ke Supabase)
  const cookieStore = await cookies();
  const token = cookieStore.get(TEACHER_COOKIE)?.value;
  const session = await verifyTeacherToken(token);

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
  }

  return (
    <TeacherDashboardClient
      role={session.role}
      displayName={session.name}
      email={session.email}
      subjects={subjects}
      chaptersBySubject={chaptersBySubject}
    />
  );
}

export default function TeacherPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100svh] flex items-center justify-center bg-slate-50 text-sm font-semibold text-slate-500">
          Memuat panel pengajar...
        </div>
      }
    >
      <TeacherDashboardLoader />
    </Suspense>
  );
}
