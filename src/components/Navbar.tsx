"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

interface NavItem {
  href: string;
  label: string;
  match: (pathname: string) => boolean;
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Portal",
    match: (path) => path === "/",
  },
  {
    href: "/modul/fisika/kelas-10",
    label: "Fisika X",
    match: (path) => path.startsWith("/modul/fisika/kelas-10"),
  },
  {
    href: "/panduan-guru",
    label: "Panduan Guru",
    match: (path) => path.startsWith("/panduan-guru"),
  },
  {
    href: "/studio",
    label: "Studio Guru",
    match: (path) => path.startsWith("/studio"),
    badge: "Segera",
  },
];

export default function Navbar() {
  const pathname = usePathname() || "/";
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-40 bg-[#0f2942] text-white border-b border-white/10 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0e7490] rounded-lg"
          onClick={() => setMenuOpen(false)}
        >
          <span className="w-9 h-9 rounded-lg bg-[#0e7490] flex items-center justify-center shrink-0 border border-white/15">
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              <path d="M9 8h6M9 12h4" />
            </svg>
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-bold text-sm sm:text-base tracking-tight">
              E-Modul SMAM 18
            </span>
            <span className="text-[11px] text-slate-300 hidden sm:inline">
              School of Champion · Jakarta
            </span>
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#0e7490] text-white"
                    : "text-slate-200 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span>{item.label}</span>
                {item.badge ? (
                  <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-full bg-[#d97706] text-white leading-none">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-100 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0e7490]"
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

      {menuOpen ? (
        <nav
          aria-label="Navigasi seluler"
          className="md:hidden border-t border-white/10 bg-[#091b2d] px-4 py-3 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#0e7490] text-white"
                    : "text-slate-200 hover:bg-white/10"
                }`}
              >
                <span>{item.label}</span>
                {item.badge ? (
                  <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-[#d97706] text-white">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      ) : null}
    </header>
  );
}
