"use client";

import Link from "next/link";
import { useState } from "react";
import ModuleCatalog, {
  type CatalogChapterRef,
} from "@/components/ModuleCatalog";
import {
  ArrowRightIcon,
  BookOpenIcon,
  LayersIcon,
} from "@/components/PortalIcons";
import type { GradeLevel, StaffRole } from "@/lib/portalSessionCookie";
import type { SubjectEntry } from "@/types/emodul";

const LOGOUT_FETCH_TIMEOUT_MS = 5_000;

interface TeacherDashboardClientProps {
  role: StaffRole;
  displayName: string;
  email?: string;
  subjects: SubjectEntry[];
  chaptersBySubject: Record<string, CatalogChapterRef[]>;
}

export default function TeacherDashboardClient({
  role,
  displayName,
  email,
  subjects,
  chaptersBySubject,
}: TeacherDashboardClientProps) {
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>("10");
  const [loggingOut, setLoggingOut] = useState(false);

  const roleLabel = role === "admin" ? "Admin" : "Guru";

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
      setLoggingOut(false);
      window.location.assign("/");
    }
  }

  return (
    <div className="min-h-[100svh] flex flex-col bg-slate-50/70">
      {/* Header Minimal Khusus /guru */}
      <header className="h-16 sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_4px_20px_-14px_rgba(6,24,48,0.16)]">
        <div className="h-[2px] w-full bg-gradient-to-r from-[#0B2545] via-[#0EA5E9] to-[#D4A33A]" />
        <div className="max-w-7xl mx-auto h-[62px] px-4 sm:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="h-9 w-9 rounded-full overflow-hidden shrink-0 ring-2 ring-[#D4A33A]/55 bg-[#061830] flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/media/logo-emodul.webp"
                alt="Logo E-Modul SMAM 18"
                className="h-full w-full object-cover scale-[1.03]"
              />
            </span>
            <div className="min-w-0 leading-none">
              <p className="text-[15px] font-extrabold tracking-tight text-[#0B2545] truncate">
                E-MODUL
              </p>
              <p className="text-[9px] font-bold tracking-[0.16em] text-[#B88928] uppercase mt-0.5 truncate">
                PANEL GURU
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <nav
              aria-label="Navigasi panel guru"
              className="hidden sm:flex items-center gap-4 text-xs sm:text-sm font-semibold text-slate-600"
            >
              <Link
                href="/studio"
                className="hover:text-[#0B2545] transition-colors whitespace-nowrap"
              >
                Studio
              </Link>
              <Link
                href="/panduan-guru"
                className="hover:text-[#0B2545] transition-colors whitespace-nowrap"
              >
                Panduan
              </Link>
            </nav>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1.5 text-[11px] sm:text-xs font-bold text-[#0B2545] max-w-[155px] sm:max-w-[260px]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0EA5E9] shrink-0" />
              <span className="truncate">
                {roleLabel} &middot; {email || displayName}
              </span>
            </span>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="rounded-full bg-[#0B2545] hover:bg-[#123A6B] text-white text-xs font-semibold px-3.5 sm:px-4 py-1.5 sm:py-2 transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              {loggingOut ? "..." : "Keluar"}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-8 pb-12">
        {/* Panel Ringkas Guru */}
        <section className="mt-6 space-y-5">
          <div className="bg-gradient-to-r from-[#061830] via-[#0B2545] to-[#0E3A5F] text-white rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_14px_34px_-16px_rgba(4,17,34,0.45)] relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_90%_20%,rgba(14,165,233,0.22),transparent_48%),radial-gradient(circle_at_12%_90%,rgba(212,163,58,0.2),transparent_45%)]"
            />
            <div className="relative z-10 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  Panel Pengajar &amp; Admin
                </h1>
                <span className="rounded-full bg-[#F0C04A] text-[#041122] text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5">
                  {roleLabel}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-200/90 mt-1 truncate">
                {displayName}
                {email ? ` · ${email}` : ""} &middot; Akses seluruh jenjang
                Kelas X, XI, dan XII
              </p>
              <p className="text-[11px] text-slate-300/80 mt-2">
                Pembaruan konten modul dilakukan melalui repositori sekolah atau
                bantuan agent AI agar tetap ringan dan terstandar.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link
              href="/studio"
              className="group bg-white rounded-2xl border border-slate-200/90 p-5 flex items-start gap-4 shadow-sm hover:shadow-md hover:border-[#0B2545]/30 transition-all"
            >
              <span className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#0B2545] to-[#123A6B] text-[#F5D37A] flex items-center justify-center shrink-0">
                <LayersIcon className="w-5 h-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-[#0B2545]">
                    Studio E-Modul
                  </h2>
                  <ArrowRightIcon className="w-4 h-4 text-slate-400 group-hover:text-[#0B2545] group-hover:translate-x-0.5 transition-all shrink-0" />
                </div>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                  Susun, kelola, dan pratinjau struktur e-modul sekolah.
                </p>
              </div>
            </Link>

            <Link
              href="/panduan-guru"
              className="group bg-white rounded-2xl border border-slate-200/90 p-5 flex items-start gap-4 shadow-sm hover:shadow-md hover:border-[#0B2545]/30 transition-all"
            >
              <span className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#E0B14A] to-[#C8942A] text-[#041122] flex items-center justify-center shrink-0">
                <BookOpenIcon className="w-5 h-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-[#0B2545]">
                    Panduan Guru
                  </h2>
                  <ArrowRightIcon className="w-4 h-4 text-slate-400 group-hover:text-[#0B2545] group-hover:translate-x-0.5 transition-all shrink-0" />
                </div>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                  Standar penulisan 4 tahap dan aturan media mandiri.
                </p>
              </div>
            </Link>
          </div>
        </section>

        {/* Pratinjau Katalog Semua Kelas */}
        <ModuleCatalog
          subjects={subjects}
          chaptersBySubject={chaptersBySubject}
          selectedGrade={selectedGrade}
          onSelectGrade={setSelectedGrade}
          viewerRole={role}
          compact
        />
      </main>

      <footer className="border-t border-slate-200/80 bg-white py-4 text-center text-[11px] text-slate-500">
        &copy; 2026 SMA Muhammadiyah 18 Jakarta &middot; Panel Pengajar
      </footer>
    </div>
  );
}
