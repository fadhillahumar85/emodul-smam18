"use client";

import Link from "next/link";
import {
  ArrowRightIcon,
  BookTextIcon,
  CalculatorIcon,
  CompassIcon,
  GraduationCapIcon,
  LayersIcon,
  StarOctagonIcon,
} from "@/components/PortalIcons";
import type { SubjectGroup } from "@/types/emodul";

interface SchoolPortalHeroProps {
  totalSubjects: number;
  groupCounts: Record<SubjectGroup, number>;
  campusImageUrl?: string;
  onSelectGroup?: (group: SubjectGroup) => void;
}

const RUMPUN_CARDS: Array<{
  key: SubjectGroup;
  title: string;
  icon: typeof CalculatorIcon;
  accent: string;
}> = [
  {
    key: "mipa",
    title: "MIPA & Informatika",
    icon: CalculatorIcon,
    accent: "text-teal-300 bg-teal-400/15 border-teal-300/25",
  },
  {
    key: "bahasa",
    title: "Bahasa & Literasi",
    icon: BookTextIcon,
    accent: "text-sky-300 bg-sky-400/15 border-sky-300/25",
  },
  {
    key: "ips",
    title: "IPS & Humaniora",
    icon: CompassIcon,
    accent: "text-amber-300 bg-amber-400/15 border-amber-300/25",
  },
  {
    key: "pai",
    title: "PAI & Karakter",
    icon: StarOctagonIcon,
    accent: "text-emerald-300 bg-emerald-400/15 border-emerald-300/25",
  },
];

export default function SchoolPortalHero({
  totalSubjects,
  groupCounts,
  campusImageUrl,
  onSelectGroup,
}: SchoolPortalHeroProps) {
  function handleGroupClick(group: SubjectGroup) {
    if (onSelectGroup) {
      onSelectGroup(group);
    }
    const target = document.getElementById("katalog");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <section className="relative w-full overflow-hidden hero-flagship-bg text-white">
      {/* Opsional: foto gedung sekolah/suasana belajar umum bila nanti tersedia */}
      {campusImageUrl ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url(${campusImageUrl})` }}
        />
      ) : null}

      {/* Pola geometris modern-Islami halus (SVG murni ringan) */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.07]"
      >
        <defs>
          <pattern
            id="smam18-arch-grid"
            width="64"
            height="64"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 64 0 L 0 0 0 64"
              fill="none"
              stroke="#99f6e4"
              strokeWidth="0.65"
            />
            <path
              d="M32 10 L40 24 L54 32 L40 40 L32 54 L24 40 L10 32 L24 24 Z"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="0.55"
              opacity="0.7"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#smam18-arch-grid)" />
      </svg>

      {/* Ornamen bintang delapan sudut samar */}
      <svg
        aria-hidden="true"
        viewBox="0 0 280 280"
        className="pointer-events-none absolute -right-24 -top-20 w-[340px] h-[340px] sm:w-[480px] sm:h-[480px] opacity-[0.065] text-amber-300"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.1}
      >
        <rect x="52" y="52" width="176" height="176" rx="10" />
        <rect
          x="52"
          y="52"
          width="176"
          height="176"
          rx="10"
          transform="rotate(45 140 140)"
        />
        <circle cx="140" cy="140" r="68" stroke="#5eead4" strokeDasharray="4 6" />
        <circle cx="140" cy="140" r="102" stroke="#5eead4" opacity="0.55" />
      </svg>

      {/* Tata letak asimetris 12 kolom */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-20 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Kolom Kiri (7 kolom) */}
          <div className="lg:col-span-7 space-y-6 min-w-0 animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full backdrop-blur-md bg-white/10 border border-white/15 px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold text-teal-100 max-w-full">
              <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
              <span className="leading-snug min-w-0">
                Portal Resmi Pembelajaran Digital &bull; SMA Muhammadiyah 18
                Jakarta
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight leading-[1.08] text-white break-words">
              Satu Ruang Belajar untuk{" "}
              <span className="bg-gradient-to-r from-teal-300 via-emerald-200 to-amber-300 bg-clip-text text-transparent">
                Seluruh Mata Pelajaran
              </span>
            </h1>

            <p className="text-sm sm:text-base lg:text-[1.06rem] text-slate-200/95 max-w-2xl leading-relaxed">
              Ekosistem e-modul interaktif untuk siswa Kelas X, XI, dan XII —
              mencakup rumpun MIPA, Bahasa, IPS, hingga Pendidikan Agama Islam
              dalam satu portal yang ringan di HP maupun laptop.
            </p>

            {/* 2 CTA Utama */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/#katalog"
                className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:brightness-110 text-white text-sm sm:text-base font-bold transition-all shadow-lg shadow-teal-900/40 ring-1 ring-teal-300/30"
              >
                <span>Jelajahi {totalSubjects} Mapel</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
              <Link
                href="/#jenjang"
                className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-xl backdrop-blur-md bg-white/10 hover:bg-white/18 border border-white/20 text-white text-sm sm:text-base font-semibold transition-all"
              >
                <span>Pilih Jenjang Kelas</span>
              </Link>
            </div>

            {/* 3 Info Ringkas */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 pt-2 text-xs sm:text-sm text-teal-100/90 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <LayersIcon className="w-4 h-4 text-amber-300 shrink-0" />
                <span>{totalSubjects} Mata Pelajaran</span>
              </span>
              <span
                aria-hidden="true"
                className="hidden sm:inline text-white/25"
              >
                &bull;
              </span>
              <span className="inline-flex items-center gap-1.5">
                <GraduationCapIcon className="w-4 h-4 text-teal-300 shrink-0" />
                <span>Kelas X&ndash;XII (Fase E &amp; F)</span>
              </span>
              <span
                aria-hidden="true"
                className="hidden sm:inline text-white/25"
              >
                &bull;
              </span>
              <span className="inline-flex items-center gap-1.5">
                <StarOctagonIcon className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>4 Rumpun Kurikulum</span>
              </span>
            </div>
          </div>

          {/* Kolom Kanan (5 kolom): Bento Hub Lintas Rumpun */}
          <div className="lg:col-span-5 min-w-0 animate-fade-up-1">
            <aside
              aria-label="Jelajahi berdasarkan rumpun"
              className="rounded-3xl backdrop-blur-md bg-white/[0.07] border border-white/15 p-5 sm:p-6 shadow-[0_24px_60px_-18px_rgba(0,0,0,0.5)] space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber-300">
                  Jelajahi Berdasarkan Rumpun
                </p>
                <span className="text-[11px] font-semibold text-teal-200">
                  {totalSubjects} Mapel
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {RUMPUN_CARDS.map((card) => {
                  const Icon = card.icon;
                  const count = groupCounts[card.key] ?? 0;
                  return (
                    <button
                      key={card.key}
                      type="button"
                      onClick={() => handleGroupClick(card.key)}
                      className="group text-left h-full flex flex-col justify-between rounded-2xl bg-[#071627]/55 hover:bg-[#071627]/80 border border-white/10 hover:border-teal-300/40 p-3.5 sm:p-4 transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
                    >
                      <span
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${card.accent}`}
                      >
                        <Icon className="w-5 h-5" />
                      </span>
                      <div className="mt-3 min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-white leading-snug">
                          {card.title}
                        </p>
                        <p className="text-[11px] text-slate-300 mt-0.5">
                          {count} Mapel
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10">
                <span className="text-[11px] font-medium text-slate-300">
                  Terpadu &bull; Kurikulum Sekolah
                </span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-300/30 text-[10px] font-bold uppercase tracking-wider text-amber-200">
                  School of Champion
                </span>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
