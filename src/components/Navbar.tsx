"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import SchoolLogo from "@/components/SchoolLogo";
import type { SubjectEntry } from "@/types/emodul";

interface NavbarProps {
  subjects?: SubjectEntry[];
}

type OpenDropdown = "kelas" | "guru" | null;

const PHYSICS_GRADES = [
  {
    grade: "kelas-10",
    label: "Fisika Kelas X",
    meta: "Fase E · 3 Bab Interaktif",
    href: "/modul/fisika/kelas-10",
    active: true,
  },
  {
    grade: "kelas-11",
    label: "Fisika Kelas XI",
    meta: "Fase F · Mekanika, Fluida, Gelombang",
    href: "/#rak-kelas",
    active: false,
  },
  {
    grade: "kelas-12",
    label: "Fisika Kelas XII",
    meta: "Fase F Lanjutan · Listrik, Magnet, Modern",
    href: "/#rak-kelas",
    active: false,
  },
];

export default function Navbar({ subjects = [] }: NavbarProps) {
  const pathname = usePathname() || "/";
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<OpenDropdown>(null);
  const [trackedPathname, setTrackedPathname] = useState(pathname);
  const navRef = useRef<HTMLDivElement>(null);

  // Tutup dropdown/drawer saat rute berubah tanpa memanggil setState di dalam useEffect
  if (trackedPathname !== pathname) {
    setTrackedPathname(pathname);
    setMenuOpen(false);
    setOpenDropdown(null);
  }

  // Halaman ber-hero full-width: "/" dan "/modul/[subject]/[grade]"
  const isHeroPage =
    pathname === "/" || /^\/modul\/[^/]+\/[^/]+\/?$/.test(pathname);
  const isTransparent = isHeroPage && !scrolled && !menuOpen;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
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
        setOpenDropdown(null);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenDropdown(null);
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

  const activeFisikaEntry = subjects.find(
    (s) => s.slug === "fisika" && s.status === "active"
  );
  const kelasXHref = activeFisikaEntry
    ? `/modul/${activeFisikaEntry.slug}/${activeFisikaEntry.grade}`
    : "/modul/fisika/kelas-10";

  const isKelasActive = pathname.startsWith("/modul/");
  const isGuruActive =
    pathname.startsWith("/panduan-guru") || pathname.startsWith("/studio");

  const headerPositionClass = isHeroPage
    ? "fixed top-0 left-0 right-0"
    : "sticky top-0";
  const headerSurfaceClass = isTransparent
    ? "bg-gradient-to-b from-[#071829]/72 via-[#071829]/32 to-transparent border-b border-transparent"
    : "bg-[#0f2942]/94 backdrop-blur-md shadow-md border-b border-white/10";

  return (
    <header
      className={`no-print print:hidden z-40 text-white transition-all duration-300 ${headerPositionClass} ${headerSurfaceClass}`}
    >
      <div
        ref={navRef}
        className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3"
      >
        {/* Brand kiri */}
        <Link
          href="/"
          className="flex items-center gap-2.5 min-w-0 shrink focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0e7490] rounded-lg"
          onClick={() => {
            setMenuOpen(false);
            setOpenDropdown(null);
          }}
        >
          <SchoolLogo className="w-9 h-9" />
          <span className="flex flex-col leading-tight min-w-0">
            <span className="font-bold text-sm sm:text-base tracking-tight drop-shadow-xs truncate">
              E-Modul Fisika
            </span>
            <span className="text-[11px] text-cyan-100/85 truncate hidden sm:inline">
              SMA Muhammadiyah 18 Jakarta
            </span>
          </span>
        </Link>

        {/* Menu desktop */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-1 shrink-0"
        >
          <Link
            href="/"
            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              pathname === "/"
                ? isTransparent
                  ? "bg-white/18 text-white backdrop-blur-xs"
                  : "bg-[#0e7490] text-white"
                : "text-slate-100 hover:bg-white/12 hover:text-white"
            }`}
          >
            Beranda
          </Link>

          {/* Dropdown Kelas Fisika */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openDropdown === "kelas"}
              onClick={() =>
                setOpenDropdown((prev) => (prev === "kelas" ? null : "kelas"))
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                isKelasActive || openDropdown === "kelas"
                  ? isTransparent
                    ? "bg-white/18 text-white"
                    : "bg-[#0e7490] text-white"
                  : "text-slate-100 hover:bg-white/12 hover:text-white"
              }`}
            >
              <span>Kelas Fisika</span>
              <svg
                viewBox="0 0 24 24"
                className={`w-4 h-4 transition-transform ${
                  openDropdown === "kelas" ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {openDropdown === "kelas" ? (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white text-[#1e293b] shadow-xl border border-slate-200 p-2 z-50">
                <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
                  Tingkat Kelas Fisika
                </p>
                <div className="space-y-1">
                  {PHYSICS_GRADES.map((item) => (
                    <Link
                      key={item.grade}
                      href={item.grade === "kelas-10" ? kelasXHref : item.href}
                      onClick={() => setOpenDropdown(null)}
                      className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl transition-colors ${
                        item.active
                          ? "hover:bg-cyan-50"
                          : "hover:bg-slate-50 opacity-85"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#0f2942]">
                          {item.label}
                        </p>
                        <p className="text-xs text-[#64748b] truncate">
                          {item.meta}
                        </p>
                      </div>
                      {item.active ? (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-[#047857] border border-emerald-200 shrink-0">
                          Aktif
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-50 text-[#d97706] border border-amber-200 shrink-0">
                          Segera
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {/* Dropdown Panduan & Guru (termasuk Studio v2.0) */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openDropdown === "guru"}
              onClick={() =>
                setOpenDropdown((prev) => (prev === "guru" ? null : "guru"))
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                isGuruActive || openDropdown === "guru"
                  ? isTransparent
                    ? "bg-white/18 text-white"
                    : "bg-[#0e7490] text-white"
                  : "text-slate-100 hover:bg-white/12 hover:text-white"
              }`}
            >
              <span>Panduan &amp; Guru</span>
              <svg
                viewBox="0 0 24 24"
                className={`w-4 h-4 transition-transform ${
                  openDropdown === "guru" ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {openDropdown === "guru" ? (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white text-[#1e293b] shadow-xl border border-slate-200 p-2 z-50">
                <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
                  Sumber Daya Guru
                </p>
                <Link
                  href={`${kelasXHref}#tim-guru`}
                  onClick={() => setOpenDropdown(null)}
                  className="block px-3 py-2.5 rounded-xl hover:bg-cyan-50 transition-colors"
                >
                  <p className="text-sm font-bold text-[#0f2942]">
                    Profil Guru
                  </p>
                  <p className="text-xs text-[#64748b]">
                    Tim pengampu serumpun Fisika SMAM 18
                  </p>
                </Link>
                <Link
                  href="/panduan-guru"
                  onClick={() => setOpenDropdown(null)}
                  className="block px-3 py-2.5 rounded-xl hover:bg-cyan-50 transition-colors"
                >
                  <p className="text-sm font-bold text-[#0f2942]">
                    Panduan Guru
                  </p>
                  <p className="text-xs text-[#64748b]">
                    Media mandiri, checklist &amp; sitasi
                  </p>
                </Link>
                <div className="my-1 border-t border-slate-100" />
                <Link
                  href="/studio"
                  onClick={() => setOpenDropdown(null)}
                  className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl hover:bg-amber-50/70 transition-colors"
                >
                  <div>
                    <p className="text-sm font-bold text-[#0f2942]">
                      Studio (v2.0)
                    </p>
                    <p className="text-xs text-[#64748b]">
                      Pratinjau generator draf PDF-to-JSON
                    </p>
                  </div>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-50 text-[#d97706] border border-amber-200 shrink-0">
                    Pratinjau
                  </span>
                </Link>
              </div>
            ) : null}
          </div>
        </nav>

        {/* Toggle HP (<= 768px) */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-white hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0e7490] shrink-0"
        >
          {menuOpen ? (
            <svg
              viewBox="0 0 24 24"
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
            >
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Drawer menu HP */}
      {menuOpen ? (
        <nav
          aria-label="Navigasi seluler"
          className="md:hidden border-t border-white/10 bg-[#091b2d]/98 backdrop-blur-md px-4 py-4 space-y-4 shadow-xl"
        >
          <div>
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className={`block px-3.5 py-2.5 rounded-xl text-sm font-semibold ${pathname === "/"
                ? "bg-[#0e7490] text-white"
                : "text-slate-100 hover:bg-white/10"
                }`}
            >
              Beranda
            </Link>
          </div>

          <div className="space-y-1">
            <p className="px-3.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
              Kelas Fisika
            </p>
            {PHYSICS_GRADES.map((item) => (
              <Link
                key={`m-${item.grade}`}
                href={item.grade === "kelas-10" ? kelasXHref : item.href}
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm text-slate-100 hover:bg-white/10"
              >
                <span className="min-w-0 truncate">{item.label}</span>
                <span
                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0 ${
                    item.active
                      ? "bg-[#047857] text-white"
                      : "bg-[#d97706] text-white"
                  }`}
                >
                  {item.active ? "Aktif" : "Segera"}
                </span>
              </Link>
            ))}
          </div>

          <div className="space-y-1 pt-2 border-t border-white/10">
            <p className="px-3.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
              Panduan &amp; Guru
            </p>
            <Link
              href={`${kelasXHref}#tim-guru`}
              onClick={() => setMenuOpen(false)}
              className="block px-3.5 py-2.5 rounded-xl text-sm text-slate-100 hover:bg-white/10"
            >
              Profil Guru
            </Link>
            <Link
              href="/panduan-guru"
              onClick={() => setMenuOpen(false)}
              className={`block px-3.5 py-2.5 rounded-xl text-sm ${
                pathname.startsWith("/panduan-guru")
                  ? "bg-[#0e7490] text-white font-semibold"
                  : "text-slate-100 hover:bg-white/10"
              }`}
            >
              Panduan Guru
            </Link>
            <Link
              href="/studio"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm text-slate-100 hover:bg-white/10"
            >
              <span>Studio (v2.0)</span>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#d97706] text-white shrink-0">
                Pratinjau
              </span>
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
