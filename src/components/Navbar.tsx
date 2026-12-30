"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRightIcon,
  ChevronDownIcon,
  MenuIcon,
  XIcon,
} from "@/components/PortalIcons";
import SchoolLogo from "@/components/SchoolLogo";

export default function Navbar() {
  const pathname = usePathname() || "/";
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [guruOpen, setGuruOpen] = useState(false);
  const [trackedPathname, setTrackedPathname] = useState(pathname);
  const navRef = useRef<HTMLDivElement>(null);

  if (trackedPathname !== pathname) {
    setTrackedPathname(pathname);
    setMenuOpen(false);
    setGuruOpen(false);
  }

  const isHeroPage =
    pathname === "/" || /^\/modul\/[^/]+\/[^/]+\/?$/.test(pathname);
  const isTransparent = isHeroPage && !scrolled && !menuOpen;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    const frameId = window.requestAnimationFrame(handleScroll);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [pathname]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setGuruOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setGuruOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const isGuruActive =
    pathname.startsWith("/panduan-guru") || pathname.startsWith("/studio");

  const headerPositionClass = isHeroPage
    ? "fixed top-0 left-0 right-0"
    : "sticky top-0";
  const headerSurfaceClass = isTransparent
    ? "bg-gradient-to-b from-[#071627]/80 via-[#071627]/35 to-transparent border-b border-transparent"
    : "bg-[#071627]/94 backdrop-blur-xl shadow-lg shadow-[#05101d]/25 border-b border-white/10";

  return (
    <header
      className={`no-print print:hidden z-40 text-white transition-all duration-300 ${headerPositionClass} ${headerSurfaceClass}`}
    >
      <div
        ref={navRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-[70px] flex items-center justify-between gap-2 sm:gap-4"
      >
        {/* Brand SMAM 18 */}
        <Link
          href="/"
          className="flex items-center gap-2.5 sm:gap-3 min-w-0 shrink focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] rounded-xl"
          onClick={() => {
            setMenuOpen(false);
            setGuruOpen(false);
          }}
        >
          <SchoolLogo className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl" />
          <span className="flex flex-col leading-tight min-w-0">
            <span className="font-extrabold text-sm sm:text-base tracking-tight text-white truncate">
              E-Modul SMAM 18
            </span>
            <span className="text-[11px] text-teal-100/80 truncate hidden sm:inline">
              School of Champion &bull; Jakarta
            </span>
          </span>
        </Link>

        {/* Navigasi Desktop */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-1 lg:gap-1.5 shrink-0"
        >
          <Link
            href="/"
            className={`px-3 lg:px-3.5 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
              pathname === "/"
                ? "bg-white/14 text-white border border-white/15"
                : "text-slate-200 hover:bg-white/10 hover:text-white border border-transparent"
            }`}
          >
            Beranda
          </Link>

          <Link
            href="/#katalog"
            className="px-3 lg:px-3.5 py-2 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap"
          >
            Katalog Mapel
          </Link>

          <Link
            href="/#jenjang"
            className="px-3 lg:px-3.5 py-2 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap"
          >
            Jenjang Kelas
          </Link>

          {/* Dropdown Guru & Panduan */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={guruOpen}
              onClick={() => setGuruOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 lg:px-3.5 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                isGuruActive || guruOpen
                  ? "bg-white/14 text-white border border-white/15"
                  : "text-slate-200 hover:bg-white/10 hover:text-white border border-transparent"
              }`}
            >
              <span>Guru &amp; Panduan</span>
              <ChevronDownIcon
                className={`w-4 h-4 transition-transform duration-200 ${
                  guruOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {guruOpen ? (
              <div className="absolute right-0 mt-2.5 w-72 rounded-2xl bg-white text-[#0f172a] shadow-2xl shadow-[#071627]/20 border border-slate-200/90 p-2 z-50">
                <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
                  Sumber Daya Pendidik
                </p>
                <Link
                  href="/panduan-guru"
                  onClick={() => setGuruOpen(false)}
                  className="block px-3 py-2.5 rounded-xl hover:bg-teal-50/80 transition-colors"
                >
                  <p className="text-sm font-bold text-[#071627]">
                    Panduan Penyusunan
                  </p>
                  <p className="text-xs text-[#64748b] mt-0.5">
                    Checklist mutu, struktur bab &amp; aturan sitasi
                  </p>
                </Link>
                <Link
                  href="/panduan-guru#media"
                  onClick={() => setGuruOpen(false)}
                  className="block px-3 py-2.5 rounded-xl hover:bg-teal-50/80 transition-colors"
                >
                  <p className="text-sm font-bold text-[#071627]">
                    Standar Media Mandiri
                  </p>
                  <p className="text-xs text-[#64748b] mt-0.5">
                    Penempatan aset ringan &amp; server sekolah
                  </p>
                </Link>
                <div className="my-1.5 border-t border-slate-100" />
                <Link
                  href="/studio"
                  onClick={() => setGuruOpen(false)}
                  className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl hover:bg-amber-50/80 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#071627]">
                      Studio E-Modul (v2.0)
                    </p>
                    <p className="text-xs text-[#64748b] mt-0.5">
                      Pratinjau generator draf modul guru
                    </p>
                  </div>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-50 text-[#b45309] border border-amber-200 shrink-0">
                    v2.0
                  </span>
                </Link>
              </div>
            ) : null}
          </div>

          {/* CTA Kanan */}
          <Link
            href="/#katalog"
            className="ml-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[#0F766E] via-[#0D9488] to-[#D99B26] hover:brightness-110 transition-all shadow-md shadow-[#0F766E]/25 ring-1 ring-white/20 whitespace-nowrap"
          >
            <span>Pilih Mapel</span>
            <ArrowRightIcon className="w-3.5 h-3.5" />
          </Link>
        </nav>

        {/* Tombol Menu HP */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl text-white hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] shrink-0"
        >
          {menuOpen ? (
            <XIcon className="w-6 h-6" />
          ) : (
            <MenuIcon className="w-6 h-6" />
          )}
        </button>
      </div>

      {/* Drawer Menu HP */}
      {menuOpen ? (
        <nav
          aria-label="Navigasi seluler"
          className="md:hidden border-t border-white/10 bg-[#071627]/98 backdrop-blur-xl px-4 py-4 space-y-3 shadow-2xl max-h-[calc(100vh-4rem)] overflow-y-auto"
        >
          <div className="space-y-1">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className={`block px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                pathname === "/"
                  ? "bg-[#0F766E] text-white"
                  : "text-slate-100 hover:bg-white/10"
              }`}
            >
              Beranda
            </Link>
            <Link
              href="/#katalog"
              onClick={() => setMenuOpen(false)}
              className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-100 hover:bg-white/10"
            >
              Katalog Mapel
            </Link>
            <Link
              href="/#jenjang"
              onClick={() => setMenuOpen(false)}
              className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-100 hover:bg-white/10"
            >
              Jenjang Kelas
            </Link>
          </div>

          <div className="pt-2 border-t border-white/10 space-y-1">
            <p className="px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-teal-300">
              Guru &amp; Panduan
            </p>
            <Link
              href="/panduan-guru"
              onClick={() => setMenuOpen(false)}
              className="block px-3.5 py-2.5 rounded-xl text-sm text-slate-100 hover:bg-white/10"
            >
              Panduan Penyusunan
            </Link>
            <Link
              href="/panduan-guru#media"
              onClick={() => setMenuOpen(false)}
              className="block px-3.5 py-2.5 rounded-xl text-sm text-slate-100 hover:bg-white/10"
            >
              Standar Media Mandiri
            </Link>
            <Link
              href="/studio"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm text-slate-100 hover:bg-white/10"
            >
              <span>Studio E-Modul (v2.0)</span>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#D99B26] text-[#071627] shrink-0">
                v2.0
              </span>
            </Link>
          </div>

          <div className="pt-2 border-t border-white/10">
            <Link
              href="/#katalog"
              onClick={() => setMenuOpen(false)}
              className="inline-flex w-full items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[#0F766E] via-[#0D9488] to-[#D99B26] shadow-md"
            >
              <span>Pilih Mapel</span>
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
