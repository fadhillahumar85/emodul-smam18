"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export default function AppChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const isStandalone =
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/siswa" ||
    pathname.startsWith("/siswa/") ||
    pathname === "/guru" ||
    pathname.startsWith("/guru/");

  if (isStandalone) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 w-full min-w-0">{children}</main>
      <Footer />
    </>
  );
}
