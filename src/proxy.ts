import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { PORTAL_COOKIE, verifySession } from "@/lib/portalAuth";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(PORTAL_COOKIE)?.value;
  const session = await verifySession(token);

  const isLoginPath = pathname === "/" || pathname === "/login";
  const isStudentPath = pathname === "/siswa" || pathname.startsWith("/siswa/");
  const isTeacherArea =
    pathname === "/guru" ||
    pathname.startsWith("/guru/") ||
    pathname === "/studio" ||
    pathname.startsWith("/studio/") ||
    pathname === "/panduan-guru" ||
    pathname.startsWith("/panduan-guru/");
  const isModulePath = pathname.startsWith("/modul/");

  // Belum login
  if (!session) {
    if (pathname === "/login") {
      return NextResponse.redirect(new URL("/", request.url));
    }
    if (isStudentPath || isTeacherArea || isModulePath) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  // Sesi siswa
  if (session.role === "student") {
    if (isLoginPath || isTeacherArea) {
      return NextResponse.redirect(new URL("/siswa", request.url));
    }
    if (isModulePath) {
      const match = pathname.match(/^\/modul\/[^/]+\/kelas-([^/]+)(?:\/|$)/);
      if (match && match[1] !== session.grade) {
        return NextResponse.redirect(new URL("/siswa", request.url));
      }
    }
    return NextResponse.next();
  }

  // Sesi guru / admin
  if (isLoginPath || isStudentPath) {
    return NextResponse.redirect(new URL("/guru", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|api|media|favicon|manifest\\.webmanifest|.*\\.(?:webp|png|jpg|jpeg|svg|ico|css|js|txt|xml|woff2?)$).*)",
  ],
};
