"use client";

import { useEffect, useState } from "react";
import {
  readChapterProgress,
  subscribeChapterProgress,
} from "@/lib/safeStorage";

interface ModuleProgressBadgeProps {
  subjectSlug: string;
  grade: string;
  chapterId: string;
  totalTabs?: number;
  variant?: "badge" | "card";
}

interface BadgeState {
  percent: number;
  bestScore: number | null;
  started: boolean;
}

function readBadgeState(
  subjectSlug: string,
  grade: string,
  chapterId: string,
  totalTabs: number
): BadgeState {
  const progress = readChapterProgress(subjectSlug, grade, chapterId);
  const uniqueTabs = Array.from(new Set(progress.visitedTabs));
  const started =
    uniqueTabs.length > 1 ||
    progress.hypothesis.trim().length > 0 ||
    progress.commitment.trim().length > 0 ||
    progress.bestQuizScore !== null ||
    Boolean(progress.updatedAt);

  if (!started) {
    return { percent: 0, bestScore: null, started: false };
  }

  return {
    percent: Math.min(
      100,
      Math.round((Math.max(1, uniqueTabs.length) / totalTabs) * 100)
    ),
    bestScore: progress.bestQuizScore,
    started: true,
  };
}

export default function ModuleProgressBadge({
  subjectSlug,
  grade,
  chapterId,
  totalTabs = 5,
  variant = "badge",
}: ModuleProgressBadgeProps) {
  const [state, setState] = useState<BadgeState>({
    percent: 0,
    bestScore: null,
    started: false,
  });

  useEffect(() => {
    const refresh = () => {
      setState(readBadgeState(subjectSlug, grade, chapterId, totalTabs));
    };
    const frameId = window.requestAnimationFrame(refresh);
    const unsubscribe = subscribeChapterProgress(refresh);
    return () => {
      window.cancelAnimationFrame(frameId);
      unsubscribe();
    };
  }, [subjectSlug, grade, chapterId, totalTabs]);

  if (variant === "card") {
    const isComplete = state.percent >= 100;
    return (
      <div className="w-full space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
          <span
            className={
              !state.started
                ? "text-[#64748b]"
                : isComplete
                  ? "text-[#047857]"
                  : "text-[#0e7490]"
            }
          >
            {!state.started
              ? "Belum dimulai"
              : isComplete
                ? "Selesai · 100%"
                : `Progres tab ${state.percent}%`}
          </span>
          {state.bestScore !== null ? (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 text-[#047857] border border-emerald-200 tabular-nums">
              Skor Kuis Terbaik: {state.bestScore}
            </span>
          ) : null}
        </div>
        <div
          className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden"
          role="progressbar"
          aria-valuenow={state.percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Progres bab ${state.percent} persen`}
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isComplete ? "bg-[#047857]" : "bg-[#0e7490]"
            }`}
            style={{ width: `${state.percent}%` }}
          />
        </div>
      </div>
    );
  }

  if (!state.started) {
    return (
      <span className="text-xs font-medium text-[#64748b] bg-slate-100 px-2.5 py-1 rounded-full">
        Belum dimulai
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-xs font-semibold text-[#0e7490] bg-cyan-50 border border-cyan-200 px-2.5 py-1 rounded-full tabular-nums">
        Progres {state.percent}%
      </span>
      {state.bestScore !== null ? (
        <span className="text-xs font-semibold text-[#047857] bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full tabular-nums">
          Skor Kuis Terbaik: {state.bestScore}
        </span>
      ) : null}
    </div>
  );
}
