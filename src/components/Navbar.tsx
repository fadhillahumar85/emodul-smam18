"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import SchoolLogo from "@/components/SchoolLogo";
import type { SubjectEntry } from "@/types/emodul";

interface NavbarProps {
  subjects?: SubjectEntry[];
}

type OpenDropdown = "materi" | "info" | null;

export default function Navbar({ subjects = [] }: NavbarProps) {
  const pathname = usePathname() || "/";
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<OpenDropdown>(null);
  const navRef = useRef<HTMLDivElement>(null);

  // Halaman ber-hero full-width: "/" dan "/modul/[subject]/[grade]"
  const isHeroPage =
    pathname === "/" || /^\/modul\/[^/]+\/[^/]+\/?$/.test(pathname);
  const isTransparent = isHeroPage && !scrolled && !menuOpen;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  useEffect(() => {
    setMenuOpen(false);
    setOpenDropdown(null);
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

  const subjectItems =
    subjects.length > 0
      ? subjects
      : [
          {
            slug: "fisika",
            grade: "kelas-10",
            name: "IPA (Fisika)",
            gradeLabel: "Kelas X",
            phase: "Fase E",
            status: "active" as const,
            teacherSlugs: ["fadhillah-umar"],
            description: "",
          },
        ];

  const isMateriActive = pathname.startsWith("/modul/");
  const isInfoActive = pathname.startsWith("/panduan-guru");
  const isStudioActive = pathname.startsWith("/studio");

  const headerPositionClass = isHeroPage ? "fixed top-0 left-0 right-0" : "sticky top-0";
  const headerSurfaceClass = isTransparent
    ? "bg-gradient-to-b from-[#071829]/70 via-[#071829]/30 to-transparent border-b border-transparent"
    : "bg-[#0f2942]/92 backdrop-blur-md shadow-md border-b border-white/10";

  return (
    <header
      className={`no-print z-40 text-white transition-all duration-300 ${headerPositionClass} ${headerSurfaceClass}`}
    >
      <div
        ref={navRef}
        className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3"
      >
        {/* Brand kiri */}
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0e7490] rounded-lg"
          onClick={() => {
            setMenuOpen(false);
            setOpenDropdown(null);
          }}
        >
          <SchoolLogo className="w-9 h-9" />
          <span className="flex flex-col leading-tight">
            <span className="font-bold text-sm sm:text-base tracking-tight drop-shadow-xs">
              E-Modul SMAM 18
            </span>
            <span className="text-[11px] text-cyan-100/85 hidden sm:inline">
              School of Champion · Jakarta
            </span>
          </span>
        </Link>

        {/* Menu desktop */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-1"
        >
          <Link
            href="/"
            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
              pathname === "/"
                ? isTransparent
                  ? "bg-white/18 text-white backdrop-blur-xs"
                  : "bg-[#0e7490] text-white"
                : "text-slate-100 hover:bg-white/12 hover:text-white"
            }`}
          >
            Beranda
          </Link>

          {/* Dropdown Materi Ajar */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openDropdown === "materi"}
              onClick={() =>
                setOpenDropdown((prev) => (prev === "materi" ? null : "materi"))
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                isMateriActive || openDropdown === "materi"
                  ? isTransparent
                    ? "bg-white/18 text-white"
                    : "bg-[#0e7490] text-white"
                  : "text-slate-100 hover:bg-white/12 hover:text-white"
              }`}
            >
              <span>Materi Ajar</span>
              <svg
                viewBox="0 0 24 24"
                className={`w-4 h-4 transition-transform ${
                  openDropdown === "materi" ? "rotate-180" : ""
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

            {openDropdown === "materi" ? (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white text-[#1e293b] shadow-xl border border-slate-200 p-2 z-50">
                <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
                  Daftar Mata Pelajaran
                </p>
                <div className="space-y-1">
                  {subjectItems.map((subj) => {
                    const active = subj.status === "active";
                    return active ? (
                      <Link
                        key={`${subj.slug}-${subj.grade}`}
                        href={`/modul/${subj.slug}/${subj.grade}`}
                        onClick={() => setOpenDropdown(null)}
                        className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl hover:bg-cyan-50 transition-colors"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#0f2942]">
                            {subj.name}
                          </p>
                          <p className="text-xs text-[#64748b]">
                            {subj.gradeLabel} · {subj.phase}
                          </p>
                        </div>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-[#047857] border border-emerald-200">
                          Aktif
                        </span>
                      </Link>
                    ) : (
                      <Link
                        key={`${subj.slug}-${subj.grade}`}
                        href="/panduan-guru"
                        onClick={() => setOpenDropdown(null)}
                        className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl hover:bg-slate-50 transition-colors opacity-80"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#1e293b]">
                            {subj.name}
                          </p>
                          <p className="text-xs text-[#64748b]">
                            {subj.gradeLabel} · {subj.phase}
                          </p>
                        </div>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-50 text-[#d97706] border border-amber-200">
                          Segera
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>

          {/* Dropdown Informasi */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openDropdown === "info"}
              onClick={() =>
                setOpenDropdown((prev) => (prev === "info" ? null : "info"))
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                isInfoActive || openDropdown === "info"
                  ? isTransparent
                    ? "bg-white/18 text-white"
                    : "bg-[#0e7490] text-white"
                  : "text-slate-100 hover:bg-white/12 hover:text-white"
              }`}
            >
              <span>Informasi</span>
              <svg
                viewBox="0 0 24 24"
                className={`w-4 h-4 transition-transform ${
                  openDropdown === "info" ? "rotate-180" : ""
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

            {openDropdown === "info" ? (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white text-[#1e293b] shadow-xl border border-slate-200 p-2 z-50">
                <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
                  Tentang &amp; Standar Mutu
                </p>
                <Link
                  href="/modul/fisika/kelas-10#tim-guru"
                  onClick={() => setOpenDropdown(null)}
                  className="block px-3 py-2.5 rounded-xl hover:bg-cyan-50 transition-colors"
                >
                  <p className="text-sm font-bold text-[#0f2942]">
                    Profil Guru
                  </p>
                  <p className="text-xs text-[#64748b]">
                    Tim pengampu serumpun Fisika X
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
                    Media hibrida, checklist &amp; sitasi
                  </p>
                </Link>
              </div>
            ) : null}
          </div>

          {/* Tombol kecil Studio */}
          <Link
            href="/studio"
            className={`ml-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
              isStudioActive
                ? "bg-[#d97706] border-[#d97706] text-white"
                : "bg-white/10 hover:bg-white/20 border-white/25 text-white"
            }`}
          >
            <span>Studio</span>
            <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-[#d97706] text-white leading-none">
              Segera
            </span>
          </Link>
        </nav>

        {/* Toggle HP (<= 768px) */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-white hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0e7490]"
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
              className={`block px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                pathname === "/"
                  ? "bg-[#0e7490] text-white"
                  : "text-slate-100 hover:bg-white/10"
              }`}
            >
              Beranda
            </Link>
          </div>

          <div className="space-y-1">
            <p className="px-3.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
              Materi Ajar
            </p>
            {subjectItems.map((subj) => {
              const active = subj.status === "active";
              return (
                <Link
                  key={`m-${subj.slug}-${subj.grade}`}
                  href={
                    active ? `/modul/${subj.slug}/${subj.grade}` : "/panduan-guru"
                  }
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm text-slate-100 hover:bg-white/10"
                >
                  <span>
                    {subj.name}{" "}
                    <span className="text-slate-400 text-xs">
                      ({subj.gradeLabel})
                    </span>
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      active
                        ? "bg-[#047857] text-white"
                        : "bg-[#d97706] text-white"
                    }`}
                  >
                    {active ? "Aktif" : "Segera"}
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="space-y-1">
            <p className="px-3.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
              Informasi
            </p>
            <Link
              href="/modul/fisika/kelas-10#tim-guru"
              onClick={() => setMenuOpen(false)}
              className="block px-3.5 py-2.5 rounded-xl text-sm text-slate-100 hover:bg-white/10"
            >
              Profil Guru
            </Link>
            <Link
              href="/panduan-guru"
              onClick={() => setMenuOpen(false)}
              className={`block px-3.5 py-2.5 rounded-xl text-sm ${
                isInfoActive
                  ? "bg-[#0e7490] text-white font-semibold"
                  : "text-slate-100 hover:bg-white/10"
              }`}
            >
              Panduan Guru
            </Link>
          </div>

          <div className="pt-2 border-t border-white/10">
            <Link
              href="/studio"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/10 text-sm font-semibold text-white hover:bg-white/15"
            >
              <span>Studio Guru</span>
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#d97706] text-white">
                Segera
              </span>
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
