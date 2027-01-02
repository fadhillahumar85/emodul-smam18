import Image from "next/image";
import Link from "next/link";
import PhysicsHeroActions from "@/components/PhysicsHeroActions";

export interface HeroChapterChip {
  orderLabel: string;
  title: string;
  href: string;
}

interface PhysicsHeroProps {
  backgroundImage?: string;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  chapters?: HeroChapterChip[];
  description?: string;
  quoteText?: string;
  quoteSource?: string;
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  teacherCtaLabel?: string;
  teacherCtaHref?: string;
  stripQuote?: string;
}

const DEFAULT_CHAPTERS: HeroChapterChip[] = [
  {
    orderLabel: "01",
    title: "Pengukuran",
    href: "/modul/fisika/kelas-10/pengukuran",
  },
  {
    orderLabel: "02",
    title: "Gerak & Gaya",
    href: "/modul/fisika/kelas-10/gerak-dan-gaya",
  },
  {
    orderLabel: "03",
    title: "Energi & Momentum",
    href: "/modul/fisika/kelas-10/kekekalan-mekanika",
  },
  {
    orderLabel: "04",
    title: "Energi & Iklim",
    href: "/modul/fisika/kelas-10/energi-dan-iklim",
  },
];

const LEARNING_STAGES = [
  { number: "01", label: "Amati & Ukur" },
  { number: "02", label: "Eksplorasi Lab" },
  { number: "03", label: "Nalar Konsep" },
  { number: "04", label: "Solusi Berkelanjutan" },
];

export default function PhysicsHero({
  backgroundImage = "/media/fisika/kelas-10/hero-fisika-x.webp",
  eyebrow = "FASE E · KURIKULUM MERDEKA · SMA MUHAMMADIYAH 18 JAKARTA",
  title = "Fisika Kelas X",
  subtitle = "Sains, Energi & Masa Depan Bumi",
  chapters = DEFAULT_CHAPTERS,
  description = "Dari ketelitian sebuah alat ukur, inovasi energi bersih, hingga ikhtiar menjaga keseimbangan iklim bumi—dipelajari lewat fenomena nyata, simulasi interaktif, dan latihan bernalar.",
  quoteText = "Sungguh, Kami menciptakan segala sesuatu menurut ukuran.",
  quoteSource = "QS. Al-Qamar [54]: 49 · Landasan Ketelitian & Keseimbangan Alam",
  primaryCtaLabel = "Buka Bab 1: Pengukuran →",
  primaryCtaHref = "/modul/fisika/kelas-10/pengukuran",
  secondaryCtaLabel = "Lihat Daftar Bab",
  secondaryCtaHref = "#daftar-bab",
  teacherCtaLabel = "Panduan Guru",
  teacherCtaHref = "/panduan-guru",
  stripQuote = "Ilmu untuk Memahami Ciptaan & Merawat Bumi",
}: PhysicsHeroProps) {
  return (
    <section className="relative w-full min-h-[460px] md:min-h-[520px] flex flex-col justify-between overflow-hidden bg-[#061830] text-white">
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

      {/* Gradasi sisi kiri diperhalus agar teks tajam & sisi kanan tetap cerah */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#061830]/92 via-[#061830]/72 to-[#061830]/20"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#061830]/75 via-transparent to-[#061830]/35"
      />

      {/* Konten utama hero */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-8 flex-1 flex flex-col justify-center">
        <div className="max-w-2xl space-y-4 sm:space-y-5 min-w-0">
          {/* Logo & Judul Proporsional */}
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <span className="h-11 w-11 rounded-full overflow-hidden ring-2 ring-[#D4A33A]/60 bg-[#061830] shrink-0 shadow-lg flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/media/logo-emodul.webp"
                alt="Logo E-Modul SMAM 18 Jakarta"
                className="h-full w-full object-cover scale-[1.03]"
              />
            </span>
            <div className="min-w-0">
              <p className="text-[10.5px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[#F5D37A] drop-shadow-sm break-words">
                {eyebrow}
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-white leading-tight mt-0.5 drop-shadow-sm">
                {title}
              </h1>
              <p className="text-base sm:text-lg font-semibold text-[#E6B85C] tracking-wide mt-1 drop-shadow-sm">
                {subtitle}
              </p>
            </div>
          </div>

          {/* Spotlight 4 Bab Interaktif */}
          {chapters.length > 0 ? (
            <div className="flex flex-wrap gap-2" aria-label="Daftar bab utama">
              {chapters.map((chapter) => (
                <Link
                  key={chapter.href}
                  href={chapter.href}
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/15 rounded-xl px-3 py-2 text-xs sm:text-sm text-white transition max-w-full"
                >
                  <span className="font-bold text-[#E6B85C] shrink-0">
                    {chapter.orderLabel}
                  </span>
                  <span className="font-medium leading-snug break-words min-w-0">
                    {chapter.title}
                  </span>
                </Link>
              ))}
            </div>
          ) : null}

          {/* Deskripsi Utama */}
          <p className="text-sm sm:text-base text-slate-100/95 max-w-xl leading-relaxed drop-shadow-sm">
            {description}
          </p>

          {/* Kutipan ISMUBA Payung Semester Ganjil */}
          <blockquote className="border-l-2 border-[#D4A33A]/85 pl-3.5 py-0.5 max-w-xl">
            <p className="text-xs sm:text-sm italic text-slate-100 leading-relaxed drop-shadow-[0_1px_10px_rgba(6,24,48,0.9)]">
              &ldquo;{quoteText}&rdquo;
            </p>
            <footer className="text-[11px] font-semibold text-[#E6B85C] mt-1 leading-snug drop-shadow-[0_1px_10px_rgba(6,24,48,0.9)]">
              {quoteSource}
            </footer>
          </blockquote>

          {/* Tombol Aksi (Role-Aware) */}
          <PhysicsHeroActions
            primaryCtaLabel={primaryCtaLabel}
            primaryCtaHref={primaryCtaHref}
            secondaryCtaLabel={secondaryCtaLabel}
            secondaryCtaHref={secondaryCtaHref}
            teacherCtaLabel={teacherCtaLabel}
            teacherCtaHref={teacherCtaHref}
          />
        </div>
      </div>

      {/* Strip kaca tipis di tepi bawah hero */}
      <div className="relative z-10 w-full backdrop-blur-md bg-[#061830]/70 border-t border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] sm:text-xs text-white">
            {LEARNING_STAGES.map((stage) => (
              <span
                key={stage.number}
                className="inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <span className="font-bold text-[#E6B85C]">{stage.number}</span>
                <span className="font-semibold text-slate-100">
                  {stage.label}
                </span>
              </span>
            ))}
          </div>
          <p className="hidden md:block text-slate-300 italic text-xs text-right shrink-0">
            &ldquo;{stripQuote}&rdquo;
          </p>
        </div>
      </div>
    </section>
  );
}
