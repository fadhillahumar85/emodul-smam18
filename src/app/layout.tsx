import type { Metadata, Viewport } from "next";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { getSubjects } from "@/lib/contentRepository";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "E-Modul Fisika SMAM 18 Jakarta — School of Champion",
    template: "%s | E-Modul Fisika SMAM 18 Jakarta",
  },
  description:
    "Portal e-modul Fisika interaktif SMA Muhammadiyah 18 Jakarta berbasis Experiential Learning (David Kolb), Virtual Lab SVG/Canvas, dan integrasi nilai ISMUBA serta antikorupsi.",
  applicationName: "E-Modul Fisika SMAM 18 Jakarta",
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
        <main className="flex-1 w-full min-w-0">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
