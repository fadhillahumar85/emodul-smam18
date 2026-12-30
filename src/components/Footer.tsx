import Link from "next/link";
import SchoolLogo from "@/components/SchoolLogo";

export default function Footer() {
  return (
    <footer className="no-print print:hidden bg-[#071627] text-slate-300 border-t border-white/10 mt-16 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-teal-400/50 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 bottom-0 w-72 h-72 rounded-full bg-teal-500/8 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-0 w-72 h-72 rounded-full bg-amber-500/8 blur-3xl"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Kolom 1: Brand & Identitas Sekolah */}
          <div className="space-y-4 min-w-0">
            <Link href="/" className="inline-flex items-center gap-3">
              <SchoolLogo className="w-10 h-10 rounded-xl" />
              <span className="flex flex-col leading-tight">
                <span className="font-extrabold text-base text-white tracking-tight">
                  E-Modul SMAM 18
                </span>
                <span className="text-[11px] font-medium text-amber-300">
                  School of Champion
                </span>
              </span>
            </Link>
            <p className="text-xs sm:text-sm text-slate-300/90 leading-relaxed">
              Portal pembelajaran digital resmi{" "}
              <strong className="text-white">
                SMA Muhammadiyah 18 Jakarta
              </strong>{" "}
              untuk seluruh kelas dan mata pelajaran dalam satu ruang belajar
              terpadu.
            </p>
          </div>

          {/* Kolom 2: Navigasi */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-teal-300">
              Navigasi
            </h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/"
                  className="hover:text-white transition-colors inline-block"
                >
                  Beranda
                </Link>
              </li>
              <li>
                <Link
                  href="/#katalog"
                  className="hover:text-white transition-colors inline-block"
                >
                  Katalog 12 Mapel
                </Link>
              </li>
              <li>
                <Link
                  href="/#jenjang"
                  className="hover:text-white transition-colors inline-block"
                >
                  Jenjang Kelas
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom 3: Rumpun Kurikulum */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-teal-300">
              Rumpun Mapel
            </h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/#katalog"
                  className="hover:text-white transition-colors inline-block"
                >
                  MIPA &amp; Informatika
                </Link>
              </li>
              <li>
                <Link
                  href="/#katalog"
                  className="hover:text-white transition-colors inline-block"
                >
                  Bahasa &amp; Literasi
                </Link>
              </li>
              <li>
                <Link
                  href="/#katalog"
                  className="hover:text-white transition-colors inline-block"
                >
                  IPS &amp; Humaniora
                </Link>
              </li>
              <li>
                <Link
                  href="/#katalog"
                  className="hover:text-white transition-colors inline-block"
                >
                  PAI &amp; Karakter
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom 4: Untuk Guru */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Untuk Guru
            </h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/panduan-guru"
                  className="hover:text-white transition-colors inline-block"
                >
                  Panduan Guru
                </Link>
              </li>
              <li>
                <Link
                  href="/panduan-guru#media"
                  className="hover:text-white transition-colors inline-block"
                >
                  Standar Media Mandiri
                </Link>
              </li>
              <li>
                <Link
                  href="/studio"
                  className="hover:text-white transition-colors inline-flex items-center gap-2"
                >
                  <span>Studio v2.0</span>
                  <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
                    Pratinjau
                  </span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            &copy; 2026&ndash;2027 SMA Muhammadiyah 18 Jakarta &bull; Platform
            E-Modul Mandiri
          </p>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[11px] font-semibold text-teal-200 whitespace-nowrap">
            v1.0 &bull; School of Champion
          </span>
        </div>
      </div>
    </footer>
  );
}
