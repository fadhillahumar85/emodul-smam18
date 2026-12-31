import Link from "next/link";

export default function Footer() {
  return (
    <footer className="no-print print:hidden border-t border-slate-200/80 py-10 bg-[#FAFAF7]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <Link
            href="/"
            className="inline-flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E3156] rounded"
            aria-label="Beranda E-Modul SMAM 18 Jakarta"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/media/logo-emodul.webp"
              alt="E-Modul SMAM 18 Jakarta"
              className="h-8 w-auto object-contain mix-blend-multiply"
            />
          </Link>
          <span
            aria-hidden="true"
            className="hidden sm:inline-block h-4 w-px bg-slate-300/80"
          />
          <span className="text-xs text-[#526071]">
            SMA Muhammadiyah 18 Jakarta
          </span>
        </div>

        <nav
          aria-label="Navigasi footer"
          className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#526071]"
        >
          <Link
            href="/#katalog"
            className="hover:text-[#0E3156] transition-colors"
          >
            Mapel
          </Link>
          <span aria-hidden="true" className="text-slate-300">
            &middot;
          </span>
          <Link
            href="/#tentang"
            className="hover:text-[#0E3156] transition-colors"
          >
            Tentang
          </Link>
          <span aria-hidden="true" className="text-slate-300">
            &middot;
          </span>
          <Link
            href="/#jenjang"
            className="hover:text-[#0E3156] transition-colors"
          >
            Jenjang
          </Link>
          <span aria-hidden="true" className="text-slate-300">
            &middot;
          </span>
          <Link
            href="/panduan-guru"
            className="hover:text-[#0E3156] transition-colors"
          >
            Panduan Guru
          </Link>
          <span aria-hidden="true" className="text-slate-300">
            &middot;
          </span>
          <span className="text-slate-400">&copy; 2026</span>
        </nav>
      </div>
    </footer>
  );
}
