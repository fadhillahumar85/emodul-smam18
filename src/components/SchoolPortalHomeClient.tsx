"use client";

import type { ProgressChapterItem } from "@/components/DashboardProgressPanel";
import ModuleCatalog, {
  type CatalogChapterRef,
} from "@/components/ModuleCatalog";
import SchoolPortalHero from "@/components/SchoolPortalHero";
import type { SubjectEntry } from "@/types/emodul";

interface SchoolPortalHomeClientProps {
  subjects: SubjectEntry[];
  chaptersBySubject: Record<string, CatalogChapterRef[]>;
  progressChapters: ProgressChapterItem[];
}

export default function SchoolPortalHomeClient({
  subjects,
  chaptersBySubject,
  progressChapters,
}: SchoolPortalHomeClientProps) {
  return (
    <>
      <SchoolPortalHero progressChapters={progressChapters} />
      <ModuleCatalog
        subjects={subjects}
        chaptersBySubject={chaptersBySubject}
      />
    </>
  );
}
