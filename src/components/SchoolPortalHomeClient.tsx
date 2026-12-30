"use client";

import { useState } from "react";
import ModuleCatalog, {
  type CatalogChapterRef,
  type GroupFilter,
} from "@/components/ModuleCatalog";
import SchoolPortalHero from "@/components/SchoolPortalHero";
import type { SubjectEntry, SubjectGroup } from "@/types/emodul";

interface SchoolPortalHomeClientProps {
  subjects: SubjectEntry[];
  groupCounts: Record<SubjectGroup, number>;
  chaptersBySubject: Record<string, CatalogChapterRef[]>;
  campusImageUrl?: string;
}

export default function SchoolPortalHomeClient({
  subjects,
  groupCounts,
  chaptersBySubject,
  campusImageUrl,
}: SchoolPortalHomeClientProps) {
  const [groupFilter, setGroupFilter] = useState<GroupFilter>("all");

  function handleSelectGroupFromHero(group: SubjectGroup) {
    setGroupFilter(group);
  }

  return (
    <>
      <SchoolPortalHero
        totalSubjects={subjects.length}
        groupCounts={groupCounts}
        campusImageUrl={campusImageUrl}
        onSelectGroup={handleSelectGroupFromHero}
      />
      <ModuleCatalog
        subjects={subjects}
        chaptersBySubject={chaptersBySubject}
        groupFilter={groupFilter}
        onGroupFilterChange={setGroupFilter}
      />
    </>
  );
}
