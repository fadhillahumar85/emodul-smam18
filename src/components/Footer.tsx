"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type SessionRole = "student" | "teacher" | "admin" | null;

const STUDENT_LINKS = [{ href: "/siswa", label: "Ruang Siswa" }];

const STAFF_LINKS = [
  { href: "/siswa", label: "Ruang Siswa" },
  { href: "/guru", label: "Panel Guru" },
  { href: "/panduan-guru", label: "Panduan Guru" },
  { href: "/studio", label: "Studio" },
];

export default function Footer() {
  const [role, setRole] = useState<SessionRole>(null);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    fetch("/api/auth/session", { cache: "no-store", signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { session?: { role?: SessionRole } | null } | null) => {
        if (active && data?.session?.role) {
          setRole(data.session.role);
        }
      })
      .catch(() => {
        // Biarkan role null jika offline atau dibatalkan
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const isStaff = role === "teacher" || role === "admin";
  const footerLinks = isStaff ? STAFF_LINKS : STUDENT_LINKS;

  return (
    <footer className="no-print print:hidden bg-[#041122] text-slate-300 border-t border-white/10 py-9">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-3.5 min-w-0">
            <Link
              href={isStaff ? "/guru" : "/siswa"}
              className="h-11 w-11 rounded-full overflow-hidden ring-2 ring-[#D4A33A]/50 bg-[#061830] shrink-0 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F0C04A]"
              aria-label="E-MODUL SMAM 18 Jakarta"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/media/logo-emodul.webp"
                alt="Logo E-Modul SMAM 18"
                className="h-full w-full object-cover scale-[1.03]"
              />
            </Link>
            <div className="min-w-0">
              <p className="text-sm font-extrabold tracking-tight text-white leading-tight">
                E-MODUL SMAM 18
              </p>
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                SMA Muhammadiyah 18 Jakarta &middot; School of Champion
              </p>
            </div>
          </div>

          <nav
            aria-label="Navigasi footer"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-medium text-slate-300"
          >
            {footerLinks.map((item) => (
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

        <div className="border-t border-white/10 mt-6 pt-5 text-xs text-slate-400 flex flex-col sm:flex-row sm:justify-between gap-2">
          <p>&copy; 2026 SMA Muhammadiyah 18 Jakarta. Hak cipta dilindungi.</p>
          <p>Platform Pembelajaran Digital Mandiri</p>
        </div>
      </div>
    </footer>
  );
}
