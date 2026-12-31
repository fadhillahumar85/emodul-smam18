"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MenuIcon, XIcon } from "@/components/PortalIcons";
import {
  clearPortalSession,
  getGradeLabel,
  getPortalSession,
  subscribePortalSession,
  type PortalSession,
} from "@/lib/portalSession";

const NAV_LINKS = [
  { href: "/", label: "Beranda", matchHome: true },
  { href: "/#katalog", label: "Katalog Mapel", matchHome: false },
  { href: "/#jenjang", label: "Jenjang", matchHome: false },
  { href: "/#tentang", label: "Tentang", matchHome: false },
];

function getSessionChipLabel(session: PortalSession): string {
  if (session.role === "student" && session.grade) {
    return getGradeLabel(session.grade);
  }
  return session.role === "admin" ? "Admin" : "Guru";
}

export default function Navbar() {
  const pathname = usePathname() || "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [trackedPathname, setTrackedPathname] = useState(pathname);
  const [session, setSession] = useState<PortalSession | null>(null);

  if (trackedPathname !== pathname) {
    setTrackedPathname(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    const sync = () => {
      setSession(getPortalSession());
    };
    const frameId = window.requestAnimationFrame(sync);
    const unsubscribe = subscribePortalSession(sync);
    return () => {
      window.cancelAnimationFrame(frameId);
      unsubscribe();
    };
  }, []);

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

  function handleLogout() {
    clearPortalSession();
    setMenuOpen(false);
  }

  return (
    <header className="no-print print:hidden sticky top-0 z-50 w-full bg-white/95 backdrop-blur-lg border-b border-slate-200/80 shadow-[0_4px_24px_-12px_rgba(6,24,48,0.14)]">
      <div className="h-16 flex flex-col">
        <div
          aria-hidden="true"
          className="h-[2px] w-full shrink-0 bg-gradient-to-r from-[#0B2545] via-[#0EA5E9] to-[#D4A33A]"
        />
        <div className="max-w-7xl mx-auto w-full flex-1 px-5 sm:px-8 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 min-w-0 shrink focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2545] rounded-xl"
            onClick={() => setMenuOpen(false)}
            aria-label="Beranda E-MODUL SMAM 18 Jakarta"
          >
            <span className="h-10 w-10 rounded-full overflow-hidden shrink-0 ring-2 ring-[#D4A33A]/55 shadow-sm shadow-[#0B2545]/15 bg-[#061830] flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/media/logo-emodul.webp"
                alt="Logo E-Modul SMAM 18"
                className="h-full w-full object-cover scale-[1.03]"
              />
            </span>
            <span className="flex flex-col min-w-0">
              <span className="text-[17px] font-extrabold tracking-tight text-[#0B2545] leading-none truncate">
                E-MODUL
              </span>
              <span className="text-[9.5px] font-bold tracking-[0.18em] text-[#B88928] uppercase mt-0.5 leading-none truncate">
                SMAM 18 JAKARTA
              </span>
            </span>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-6 shrink-0"
          >
            {NAV_LINKS.map((item) => {
              const isActive = item.matchHome && pathname === "/";
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={
                    isActive
                      ? "text-sm font-bold text-[#0B2545] underline underline-offset-8 decoration-2 decoration-[#D4A33A] whitespace-nowrap"
                      : "text-sm font-semibold text-slate-600 hover:text-[#0B2545] transition-colors whitespace-nowrap"
                  }
                >
                  {item.label}
                </Link>
              );
            })}

            {session ? (
              <div className="inline-flex items-center gap-2 shrink-0 pl-1">
                <Link
                  href={
                    session.role === "student" ? "/#katalog" : "/studio"
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-bold text-[#0B2545] hover:bg-slate-200/70 transition-colors whitespace-nowrap"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4A33A]" />
                  <span>{getSessionChipLabel(session)}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-full bg-[#0B2545] hover:bg-[#123A6B] text-white text-xs font-semibold px-4 py-2 shadow-sm transition-colors whitespace-nowrap"
                >
                  Keluar
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="bg-[#0B2545] hover:bg-[#123A6B] text-white text-sm font-semibold px-5 py-2 rounded-full shadow-md shadow-[#0B2545]/20 transition-all hover:-translate-y-0.5 whitespace-nowrap"
              >
                Masuk
              </Link>
            )}
          </nav>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={
              menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"
            }
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl text-[#0B2545] hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2545] shrink-0"
          >
            {menuOpen ? (
              <XIcon className="w-5 h-5" />
            ) : (
              <MenuIcon className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav
          aria-label="Navigasi seluler"
          className="md:hidden border-t border-slate-200/80 bg-white px-5 py-4 space-y-3 shadow-lg"
        >
          <div className="flex flex-col divide-y divide-slate-100">
            {NAV_LINKS.map((item) => {
              const isActive = item.matchHome && pathname === "/";
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={
                    isActive
                      ? "py-2.5 text-sm font-bold text-[#0B2545]"
                      : "py-2.5 text-sm font-semibold text-slate-700 hover:text-[#0B2545] transition-colors"
                  }
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/panduan-guru"
              onClick={() => setMenuOpen(false)}
              className="py-2.5 text-sm font-semibold text-slate-700 hover:text-[#0B2545] transition-colors"
            >
              Panduan Guru
            </Link>
          </div>

          {session ? (
            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-bold text-[#0B2545]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D4A33A]" />
                <span>
                  {getSessionChipLabel(session)} &middot; {session.name}
                </span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full bg-[#0B2545] hover:bg-[#123A6B] text-white text-xs font-semibold px-4 py-2 transition-colors shrink-0"
              >
                Keluar
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="flex w-full items-center justify-center bg-[#0B2545] hover:bg-[#123A6B] text-white text-sm font-semibold px-5 py-2.5 rounded-full shadow-md shadow-[#0B2545]/20 transition-colors"
            >
              Masuk
            </Link>
          )}
        </nav>
      ) : null}
    </header>
  );
}
