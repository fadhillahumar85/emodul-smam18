"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface PhysicsHeroActionsProps {
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  teacherCtaLabel?: string;
  teacherCtaHref?: string;
}

type SessionRole = "student" | "teacher" | "admin" | null;

export default function PhysicsHeroActions({
  primaryCtaLabel,
  primaryCtaHref,
  secondaryCtaLabel = "Lihat Daftar Bab",
  secondaryCtaHref = "#daftar-bab",
  teacherCtaLabel = "Panduan Guru",
  teacherCtaHref = "/panduan-guru",
}: PhysicsHeroActionsProps) {
  const [role, setRole] = useState<SessionRole>(null);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    fetch("/api/auth/session", { cache: "no-store", signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { session?: { role?: SessionRole } | null } | null) => {
        if (active && data?.session?.role) {
          setRole(data.session.role);
        }
      })
      .catch(() => {
        // Biarkan role null jika offline atau dibatalkan
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const isStaff = role === "teacher" || role === "admin";

  function handleScrollToTarget(event: React.MouseEvent<HTMLAnchorElement>) {
    if (!secondaryCtaHref.startsWith("#")) return;
    const targetId = secondaryCtaHref.slice(1);
    const el = document.getElementById(targetId);
    if (!el) return;
    event.preventDefault();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
      <Link
        href={primaryCtaHref}
        className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0B4F6C] hover:from-[#0D655E] hover:to-[#093F57] text-white text-sm sm:text-[15px] font-bold transition-all shadow-lg shadow-[#041122]/45 ring-1 ring-[#D4A33A]/55"
      >
        <span>{primaryCtaLabel}</span>
      </Link>

      <a
        href={secondaryCtaHref}
        onClick={handleScrollToTarget}
        className="inline-flex items-center justify-center px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/25 text-white text-sm sm:text-[15px] font-semibold transition-all"
      >
        {secondaryCtaLabel}
      </a>

      {isStaff ? (
        <Link
          href={teacherCtaHref}
          className="inline-flex items-center justify-center px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl bg-[#D4A33A]/18 hover:bg-[#D4A33A]/30 backdrop-blur-md border border-[#E6B85C]/50 text-[#F5D37A] text-sm sm:text-[15px] font-semibold transition-all"
        >
          {teacherCtaLabel}
        </Link>
      ) : null}
    </div>
  );
}
