import Link from "next/link";

const FOOTER_LINKS = [
  { href: "/#katalog", label: "Katalog Mapel" },
  { href: "/#tentang", label: "Tentang" },
  { href: "/#jenjang", label: "Jenjang" },
  { href: "/panduan-guru", label: "Panduan Guru" },
  { href: "/studio", label: "Studio" },
];

export default function Footer() {
  return (
    <footer className="no-print print:hidden bg-[#041122] text-slate-300 border-t border-white/10 py-12">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="flex items-center gap-4 min-w-0">
            <Link
              href="/"
              className="h-14 w-14 rounded-full overflow-hidden ring-2 ring-[#D4A33A]/50 bg-[#061830] shrink-0 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F0C04A]"
              aria-label="Beranda E-MODUL SMAM 18 Jakarta"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/media/logo-emodul.webp"
                alt="Logo E-Modul SMAM 18"
                className="h-full w-full object-cover scale-[1.03]"
              />
            </Link>
            <div className="min-w-0">
              <p className="text-base font-extrabold tracking-tight text-white leading-tight">
                E-MODUL SMAM 18
              </p>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                SMA Muhammadiyah 18 Jakarta &middot; School of Champion
              </p>
            </div>
          </div>

          <nav
            aria-label="Navigasi footer"
            className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm font-medium text-slate-300"
          >
            {FOOTER_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:text-[#F5D37A] transition-colors whitespace-nowrap"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="border-t border-white/10 mt-8 pt-6 text-xs text-slate-400 flex flex-col sm:flex-row sm:justify-between gap-2">
          <p>&copy; 2026 SMA Muhammadiyah 18 Jakarta. Hak cipta dilindungi.</p>
          <p>Platform Pembelajaran Digital Mandiri</p>
        </div>
      </div>
    </footer>
  );
}
