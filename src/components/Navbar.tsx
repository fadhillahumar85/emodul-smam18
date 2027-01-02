"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MenuIcon, XIcon } from "@/components/PortalIcons";
import { getGradeLabel, type GradeLevel } from "@/lib/portalSessionCookie";

const LOGOUT_FETCH_TIMEOUT_MS = 5_000;

interface ClientSessionInfo {
  role: "student" | "teacher" | "admin";
  name: string;
  email?: string;
  grade?: GradeLevel;
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [session, setSession] = useState<ClientSessionInfo | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    fetch("/api/auth/session", { cache: "no-store", signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { session?: ClientSessionInfo | null } | null) => {
        if (active && data?.session) {
          setSession(data.session);
        }
      })
      .catch(() => {
        // Biarkan null jika offline atau dibatalkan
      });
    return () => {
      active = false;
      controller.abort();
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

  const isStaff = session?.role === "teacher" || session?.role === "admin";
  const homeHref = isStaff ? "/guru" : session?.role === "student" ? "/siswa" : "/";
  const roleChip = session
    ? session.role === "student" && session.grade
      ? `${getGradeLabel(session.grade)} · ${session.name}`
      : `${session.role === "admin" ? "Admin" : "Guru"} · ${session.name}`
    : null;

  async function handleLogout() {
    setLoggingOut(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      LOGOUT_FETCH_TIMEOUT_MS
    );

    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        signal: controller.signal,
      });
    } catch {
      // Tetap lanjutkan redirect ke halaman login
    } finally {
      clearTimeout(timeoutId);
      setMenuOpen(false);
      setLoggingOut(false);
      window.location.assign("/");
    }
  }

  return (
    <header className="no-print print:hidden sticky top-0 z-50 w-full bg-white/95 backdrop-blur-lg border-b border-slate-200/80 shadow-[0_4px_24px_-12px_rgba(6,24,48,0.14)]">
      <div className="h-16 flex flex-col">
        <div
          aria-hidden="true"
          className="h-[2px] w-full shrink-0 bg-gradient-to-r from-[#0B2545] via-[#0EA5E9] to-[#D4A33A]"
        />
        <div className="max-w-7xl mx-auto w-full flex-1 px-4 sm:px-8 flex items-center justify-between gap-3">
          <Link
            href={homeHref}
            className="inline-flex items-center gap-2.5 min-w-0 shrink focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2545] rounded-xl"
            onClick={() => setMenuOpen(false)}
            aria-label="Kembali ke Beranda E-MODUL SMAM 18 Jakarta"
          >
            <span className="h-10 w-10 rounded-full overflow-hidden shrink-0 ring-2 ring-[#D4A33A]/55 shadow-sm shadow-[#0B2545]/15 bg-[#061830] flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/media/logo-emodul.webp"
                alt="Logo E-Modul SMAM 18"
                className="h-full w-full object-cover scale-[1.03]"
              />
            </span>
            <span className="flex flex-col min-w-0 leading-none">
              <span className="text-[16px] font-extrabold tracking-tight text-[#0B2545] truncate">
                E-MODUL
              </span>
              <span className="text-[9px] font-bold tracking-[0.18em] text-[#B88928] uppercase mt-0.5 truncate">
                SMAM 18 JAKARTA
              </span>
            </span>
          </Link>

          <nav
            aria-label="Navigasi halaman dalam"
            className="hidden md:flex items-center gap-5 shrink-0"
          >
            <Link
              href={homeHref}
              className="text-sm font-semibold text-slate-600 hover:text-[#0B2545] transition-colors whitespace-nowrap"
            >
              Beranda
            </Link>
            {isStaff ? (
              <>
                <Link
                  href="/studio"
                  className="text-sm font-semibold text-slate-600 hover:text-[#0B2545] transition-colors whitespace-nowrap"
                >
                  Studio
                </Link>
                <Link
                  href="/panduan-guru"
                  className="text-sm font-semibold text-slate-600 hover:text-[#0B2545] transition-colors whitespace-nowrap"
                >
                  Panduan Guru
                </Link>
              </>
            ) : null}

            {roleChip ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-bold text-[#0B2545] max-w-[230px]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D4A33A] shrink-0" />
                <span className="truncate">{roleChip}</span>
              </span>
            ) : null}

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="bg-[#0B2545] hover:bg-[#123A6B] text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-full shadow-sm transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              {loggingOut ? "..." : "Keluar"}
            </button>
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
            <Link
              href={homeHref}
              onClick={() => setMenuOpen(false)}
              className="py-2.5 text-sm font-semibold text-slate-700 hover:text-[#0B2545]"
            >
              Beranda
            </Link>
            {isStaff ? (
              <>
                <Link
                  href="/studio"
                  onClick={() => setMenuOpen(false)}
                  className="py-2.5 text-sm font-semibold text-slate-700 hover:text-[#0B2545]"
                >
                  Studio
                </Link>
                <Link
                  href="/panduan-guru"
                  onClick={() => setMenuOpen(false)}
                  className="py-2.5 text-sm font-semibold text-slate-700 hover:text-[#0B2545]"
                >
                  Panduan Guru
                </Link>
              </>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            {roleChip ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-bold text-[#0B2545] min-w-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D4A33A] shrink-0" />
                <span className="truncate">{roleChip}</span>
              </span>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="rounded-full bg-[#0B2545] hover:bg-[#123A6B] text-white text-xs font-semibold px-4 py-2 transition-colors shrink-0"
            >
              {loggingOut ? "..." : "Keluar"}
            </button>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
