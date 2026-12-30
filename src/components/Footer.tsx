import Link from "next/link";
import SchoolLogo from "@/components/SchoolLogo";

export default function Footer() {
  return (
    <footer className="no-print print:hidden border-t border-slate-200 bg-white mt-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <SchoolLogo className="w-10 h-10 shrink-0" />
          <div className="min-w-0">
            <p className="font-bold text-sm sm:text-base text-[#0f2942] leading-snug">
              E-Modul Fisika &bull; SMA Muhammadiyah 18 Jakarta{" "}
              <span className="font-semibold text-[#0e7490]">
                (School of Champion)
              </span>
            </p>
            <p className="mt-0.5 text-xs sm:text-sm text-[#64748b] leading-relaxed">
              Pembelajaran interaktif berbasis Experiential Learning, Virtual
              Lab SVG/Canvas, dan nilai ISMUBA.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5 text-xs sm:text-sm shrink-0">
          <nav
            aria-label="Navigasi footer"
            className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-medium text-[#1e293b]"
          >
            <Link href="/" className="hover:text-[#0e7490] transition-colors">
              Beranda
            </Link>
            <Link
              href="/modul/fisika/kelas-10"
              className="hover:text-[#0e7490] transition-colors"
            >
              Kelas X
            </Link>
            <Link
              href="/panduan-guru"
              className="hover:text-[#0e7490] transition-colors"
            >
              Panduan Guru
            </Link>
          </nav>

          <span className="inline-flex items-center self-start sm:self-auto px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-semibold text-[#64748b] whitespace-nowrap">
            v1.0 &bull; Platform Mandiri
          </span>
        </div>
      </div>
    </footer>
  );
}
