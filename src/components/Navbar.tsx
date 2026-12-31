"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MenuIcon, XIcon } from "@/components/PortalIcons";

const NAV_LINKS = [
  { href: "/#katalog", label: "Katalog Mapel" },
  { href: "/#tentang", label: "Tentang" },
  { href: "/#jenjang", label: "Jenjang" },
];

export default function Navbar() {
  const pathname = usePathname() || "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [trackedPathname, setTrackedPathname] = useState(pathname);

  if (trackedPathname !== pathname) {
    setTrackedPathname(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const isGuruActive =
    pathname.startsWith("/panduan-guru") || pathname.startsWith("/studio");

  return (
    <header className="no-print print:hidden sticky top-0 z-50 w-full bg-white/95 backdrop-blur-lg border-b border-slate-200/80 shadow-[0_4px_24px_-12px_rgba(6,24,48,0.14)]">
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-gradient-to-r from-[#0B2545] via-[#0EA5E9] to-[#D4A33A]"
      />
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[76px] flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-3 min-w-0 shrink focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2545] rounded-xl"
          onClick={() => setMenuOpen(false)}
          aria-label="Beranda E-MODUL SMAM 18 Jakarta"
        >
          <span className="h-12 w-12 rounded-full overflow-hidden shrink-0 ring-2 ring-[#D4A33A]/55 shadow-md shadow-[#0B2545]/15 bg-[#061830] flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/media/logo-emodul.webp"
              alt="Logo E-Modul SMAM 18"
              className="h-full w-full object-cover scale-[1.03]"
            />
          </span>
          <span className="flex flex-col min-w-0">
            <span className="text-[19px] font-extrabold tracking-tight text-[#0B2545] leading-none truncate">
              E-MODUL
            </span>
            <span className="text-[10px] font-bold tracking-[0.18em] text-[#B88928] uppercase mt-1 leading-none truncate">
              SMAM 18 JAKARTA
            </span>
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 shrink-0"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-semibold text-slate-600 hover:text-[#0B2545] transition-colors whitespace-nowrap"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/panduan-guru"
            className={`text-sm font-semibold px-5 py-2.5 rounded-full shadow-md shadow-[#0B2545]/20 transition-all hover:-translate-y-0.5 whitespace-nowrap ${
              isGuruActive
                ? "bg-[#123A6B] text-white"
                : "bg-[#0B2545] hover:bg-[#123A6B] text-white"
            }`}
          >
            Panduan Guru
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#0B2545] hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2545] shrink-0"
        >
          {menuOpen ? (
            <XIcon className="w-5 h-5" />
          ) : (
            <MenuIcon className="w-5 h-5" />
          )}
        </button>
      </div>

      {menuOpen ? (
        <nav
          aria-label="Navigasi seluler"
          className="md:hidden border-t border-slate-200/80 bg-white px-5 py-4 space-y-3 shadow-lg"
        >
          <div className="flex flex-col divide-y divide-slate-100">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="py-3 text-sm font-semibold text-slate-700 hover:text-[#0B2545] transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <Link
            href="/panduan-guru"
            onClick={() => setMenuOpen(false)}
            className="flex w-full items-center justify-center bg-[#0B2545] hover:bg-[#123A6B] text-white text-sm font-semibold px-5 py-3 rounded-full shadow-md shadow-[#0B2545]/20 transition-colors"
          >
            Panduan Guru
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
