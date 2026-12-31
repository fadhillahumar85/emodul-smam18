"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MenuIcon, XIcon } from "@/components/PortalIcons";

const NAV_LINKS = [
  { href: "/#katalog", label: "Mapel" },
  { href: "/#tentang", label: "Tentang" },
  { href: "/panduan-guru", label: "Guru" },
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
    <header className="no-print print:hidden sticky top-0 z-40 w-full bg-[#FAFAF7]/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E3156] rounded-md"
          onClick={() => setMenuOpen(false)}
          aria-label="Beranda E-Modul SMAM 18 Jakarta"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/media/logo-emodul.webp"
            alt="E-Modul SMAM 18 Jakarta"
            className="h-10 sm:h-11 w-auto object-contain mix-blend-multiply"
          />
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-8 shrink-0"
        >
          {NAV_LINKS.map((item) => {
            const active = item.href === "/panduan-guru" && isGuruActive;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm transition-colors whitespace-nowrap ${
                  active
                    ? "text-[#0E3156] font-semibold"
                    : "text-[#526071] hover:text-[#0E3156] font-medium"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#0E3156] hover:bg-[#0E3156]/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E3156] shrink-0"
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
          className="md:hidden border-t border-slate-200/80 bg-[#FAFAF7] px-5 py-3"
        >
          <div className="flex flex-col divide-y divide-slate-200/60">
            {NAV_LINKS.map((item) => {
              const active = item.href === "/panduan-guru" && isGuruActive;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`py-3 text-sm transition-colors ${
                    active
                      ? "text-[#0E3156] font-semibold"
                      : "text-[#526071] hover:text-[#0E3156] font-medium"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
