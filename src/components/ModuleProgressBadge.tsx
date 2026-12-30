"use client";

import { useEffect, useState } from "react";
import { readChapterProgress } from "@/lib/safeStorage";

interface ModuleProgressBadgeProps {
  subjectSlug: string;
  grade: string;
  chapterId: string;
  totalTabs?: number;
}

export default function ModuleProgressBadge({
  subjectSlug,
  grade,
  chapterId,
  totalTabs = 5,
}: ModuleProgressBadgeProps) {
  const [percent, setPercent] = useState<number | null>(null);
  const [bestScore, setBestScore] = useState<number | null>(null);

  useEffect(() => {
    const progress = readChapterProgress(subjectSlug, grade, chapterId);
    const hasStarted =
      progress.visitedTabs.length > 1 ||
      progress.hypothesis.trim().length > 0 ||
      progress.commitment.trim().length > 0 ||
      progress.bestQuizScore !== null;
    if (hasStarted) {
      const pct = Math.min(
        100,
        Math.round((progress.visitedTabs.length / totalTabs) * 100)
      );
      setPercent(pct);
      setBestScore(progress.bestQuizScore);
    }
  }, [subjectSlug, grade, chapterId, totalTabs]);

  if (percent === null) {
    return (
      <span className="text-xs font-medium text-[#64748b] bg-slate-100 px-2.5 py-1 rounded-full">
        Belum dimulai
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-xs font-semibold text-[#0e7490] bg-cyan-50 border border-cyan-200 px-2.5 py-1 rounded-full">
        Progres {percent}%
      </span>
      {bestScore !== null ? (
        <span className="text-xs font-semibold text-[#047857] bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
          Skor {bestScore}
        </span>
      ) : null}
    </div>
  );
}
