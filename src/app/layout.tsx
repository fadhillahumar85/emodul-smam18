import type { Metadata, Viewport } from "next";
import { Newsreader } from "next/font/google";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-newsreader",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "E-Modul SMAM 18 | SMA Muhammadiyah 18 Jakarta",
    template: "%s | E-Modul SMAM 18 Jakarta",
  },
  description:
    "Portal e-modul digital SMA Muhammadiyah 18 Jakarta untuk Kelas X, XI, dan XII.",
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
  themeColor: "#0E3156",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`h-full antialiased ${newsreader.variable}`}>
      <body className="min-h-full flex flex-col portal-canvas text-[#0E1726]">
        <Navbar />
        <main className="flex-1 w-full min-w-0">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
