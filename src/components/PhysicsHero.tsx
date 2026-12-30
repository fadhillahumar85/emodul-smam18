import Image from "next/image";
import Link from "next/link";
import SchoolLogo from "@/components/SchoolLogo";

interface PhysicsHeroProps {
  backgroundImage?: string;
  eyebrow?: string;
  titleTop?: string;
  titleBottom?: string;
  topicBadge?: string;
  description?: string;
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
}

const PILLARS = [
  {
    label: "UKUR",
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z" />
        <path d="m14.5 12.5 2-2M11.5 9.5l2-2M8.5 6.5l2-2M17.5 15.5l2-2" />
      </svg>
    ),
  },
  {
    label: "ANALISIS",
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 3v18h18" />
        <path d="m19 9-5 5-4-4-3 3" />
      </svg>
    ),
  },
  {
    label: "PAHAMI",
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2a7 7 0 0 1 4 12.7c-.6.5-1 1.2-1 2v.3H9v-.3c0-.8-.4-1.5-1-2A7 7 0 0 1 12 2Z" />
        <path d="M9 21h6M10 17h4" />
      </svg>
    ),
  },
  {
    label: "INOVASI",
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    ),
  },
  {
    label: "SOLUSI",
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" />
      </svg>
    ),
  },
];

export default function PhysicsHero({
  backgroundImage = "/media/fisika/kelas-10/hero-fisika-x.webp",
  eyebrow = "SMA Muhammadiyah 18 Jakarta · School of Champion",
  titleTop = "FISIKA",
  titleBottom = "SMA KELAS X",
  topicBadge = "Pengukuran dalam Kerja Ilmiah • Energi Terbarukan • Pemanasan Global",
  description = "E-modul interaktif berbasis Experiential Learning dengan Virtual Lab SVG/Canvas, penekanan logika konsep, serta penguatan nilai ISMUBA dan antikorupsi.",
  primaryCtaLabel = "Mulai Belajar →",
  primaryCtaHref = "/modul/fisika/kelas-10",
  secondaryCtaLabel = "Panduan Guru",
  secondaryCtaHref = "/panduan-guru",
}: PhysicsHeroProps) {
  return (
    <section className="relative w-full min-h-[460px] md:min-h-[540px] flex flex-col justify-between overflow-hidden bg-[#071829] text-white">
      {/* Latar gambar bersih tanpa teks */}
      <Image
        src={backgroundImage}
        alt=""
        aria-hidden="true"
        fill
        preload
        sizes="100vw"
        className="object-cover object-right md:object-center scale-[1.01]"
      />

      {/* Gradient scrim gelap agar teks kiri & bawah sangat terbaca tanpa menutupi subjek kanan */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#071829]/92 via-[#0f2942]/60 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#071829]/72 via-transparent to-[#071829]/88"
      />

      {/* Konten utama hero (area negative space kiri-atas) */}
      <div className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-8 flex-1 flex flex-col justify-center">
        <div className="max-w-2xl space-y-5 min-w-0">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <SchoolLogo className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20" />
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] text-cyan-200 drop-shadow-sm">
                {eyebrow}
              </p>
              <h1 className="mt-1 font-extrabold tracking-tight leading-[1.04] drop-shadow-md break-words">
                <span className="block text-3xl sm:text-5xl md:text-6xl text-white">
                  {titleTop}
                </span>
                <span className="block text-xl sm:text-3xl md:text-4xl text-cyan-100 mt-1">
                  {titleBottom}
                </span>
              </h1>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-2xl sm:rounded-full bg-white/12 backdrop-blur-md border border-white/25 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-cyan-50 shadow-sm max-w-full">
            <span className="w-2 h-2 rounded-full bg-[#d97706] shrink-0" />
            <span className="leading-snug min-w-0">{topicBadge}</span>
          </div>

          <p className="text-sm sm:text-base text-slate-100/95 max-w-xl leading-relaxed drop-shadow-sm">
            {description}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={primaryCtaHref}
              className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-xl bg-[#0e7490] hover:bg-[#0b5d73] text-white text-sm sm:text-base font-bold transition-all shadow-lg shadow-[#071829]/40 ring-1 ring-white/15"
            >
              <span>{primaryCtaLabel}</span>
            </Link>
            <Link
              href={secondaryCtaHref}
              className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-white/12 hover:bg-white/22 backdrop-blur-md border border-white/30 text-white text-sm sm:text-base font-semibold transition-all"
            >
              {secondaryCtaLabel}
            </Link>
          </div>
        </div>
      </div>

      {/* Strip kaca tipis di tepi bawah hero */}
      <div className="relative z-10 w-full backdrop-blur-md bg-[#071829]/65 border-t border-white/15">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] sm:text-xs font-bold tracking-wider text-white">
            {PILLARS.map((item, idx) => (
              <span key={item.label} className="inline-flex items-center gap-1.5">
                <span className="text-cyan-300">{item.icon}</span>
                <span>{item.label}</span>
                {idx < PILLARS.length - 1 ? (
                  <span
                    aria-hidden="true"
                    className="ml-2.5 text-white/35 hidden sm:inline"
                  >
                    •
                  </span>
                ) : null}
              </span>
            ))}
          </div>
          <p className="text-xs text-cyan-100/90 italic lg:text-right">
            &ldquo;Fisika Memahami Alam untuk Masa Depan Berkelanjutan&rdquo;
          </p>
        </div>
      </div>
    </section>
  );
}
