import type { Metadata, Viewport } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { getSubjects } from "@/lib/contentRepository";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "E-Modul SMAM 18 Jakarta — School of Champion",
    template: "%s | E-Modul SMAM 18 Jakarta",
  },
  description:
    "Portal e-modul interaktif SMA Muhammadiyah 18 Jakarta berbasis Experiential Learning (David Kolb), Virtual Lab SVG/Canvas, dan integrasi nilai ISMUBA serta antikorupsi.",
  applicationName: "E-Modul SMAM 18 Jakarta",
  authors: [{ name: "Fadhillah Umar, S.Pd." }],
  keywords: [
    "E-Modul",
    "SMAM 18 Jakarta",
    "SMA Muhammadiyah 18 Jakarta",
    "Fisika Kelas X",
    "Fase E",
    "Experiential Learning",
    "Virtual Lab",
  ],
};

export const viewport: Viewport = {
  themeColor: "#0f2942",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const subjects = await getSubjects();

  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#f8fafc] text-[#1e293b]">
        <Navbar subjects={subjects} />
        <main className="flex-1 w-full">{children}</main>
        <footer className="no-print border-t border-slate-200 bg-white mt-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#64748b]">
            <div>
              <p className="font-semibold text-[#0f2942]">
                E-Modul SMAM 18 Jakarta · School of Champion
              </p>
              <p className="mt-1">
                SMA Muhammadiyah 18 Jakarta — Rumah bersama pembelajaran digital
                berbasis Experiential Learning.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
              <Link href="/" className="hover:text-[#0e7490] transition-colors">
                Portal
              </Link>
              <Link
                href="/modul/fisika/kelas-10"
                className="hover:text-[#0e7490] transition-colors"
              >
                Fisika X
              </Link>
              <Link
                href="/panduan-guru"
                className="hover:text-[#0e7490] transition-colors"
              >
                Panduan Guru
              </Link>
              <Link
                href="/studio"
                className="hover:text-[#0e7490] transition-colors"
              >
                Studio Guru
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
