import type { Metadata, Viewport } from "next";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "E-Modul SMAM 18 | Portal Pembelajaran SMA Muhammadiyah 18 Jakarta",
    template: "%s | E-Modul SMAM 18 Jakarta",
  },
  description:
    "Portal pembelajaran digital resmi SMA Muhammadiyah 18 Jakarta untuk seluruh mata pelajaran Kelas X, XI, dan XII.",
  applicationName: "E-Modul SMAM 18 Jakarta",
  authors: [{ name: "SMA Muhammadiyah 18 Jakarta" }],
  keywords: [
    "E-Modul",
    "SMAM 18 Jakarta",
    "SMA Muhammadiyah 18 Jakarta",
    "School of Champion",
    "Portal Pembelajaran Digital",
    "Kurikulum Merdeka",
    "Kelas X XI XII",
  ],
};

export const viewport: Viewport = {
  themeColor: "#071627",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full flex flex-col portal-canvas text-[#0f172a]">
        <Navbar />
        <main className="flex-1 w-full min-w-0">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
