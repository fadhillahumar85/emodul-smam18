import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import AppChrome from "@/components/AppChrome";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "E-Modul SMAM 18 | SMA Muhammadiyah 18 Jakarta",
    template: "%s | E-Modul SMAM 18 Jakarta",
  },
  description:
    "Portal pembelajaran digital resmi SMA Muhammadiyah 18 Jakarta untuk seluruh mata pelajaran Kelas X, XI, dan XII.",
  applicationName: "E-Modul SMAM 18 Jakarta",
  authors: [{ name: "SMA Muhammadiyah 18 Jakarta" }],
  icons: {
    icon: [{ url: "/media/logo-emodul.webp", type: "image/webp" }],
    apple: "/media/logo-emodul.webp",
  },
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
  themeColor: "#041122",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`h-full ${plusJakartaSans.variable}`}>
      <body className="min-h-full flex flex-col font-sans antialiased bg-white text-[#0B2545]">
        <AppChrome>{children}</AppChrome>
      </body>
    </html>
  );
}
