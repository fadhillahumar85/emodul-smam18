import { NextResponse, type NextRequest } from "next/server";
import {
  STUDENT_COOKIE,
  TEACHER_COOKIE,
  verifyStudentToken,
  verifyTeacherToken,
} from "@/lib/portalSessionCookie";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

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

  // 1. Verifikasi sesi Guru / Admin 100% lokal via HMAC Web Crypto (tanpa round-trip Supabase)
  const teacherToken = request.cookies.get(TEACHER_COOKIE)?.value;
  const teacherSession = await verifyTeacherToken(teacherToken);

  if (teacherSession) {
    if (isLoginPath || isStudentPath) {
      return NextResponse.redirect(new URL("/guru", request.url));
    }
    return NextResponse.next();
  }

  // 2. Verifikasi sesi Siswa 100% lokal via HMAC Web Crypto
  const studentToken = request.cookies.get(STUDENT_COOKIE)?.value;
  const studentSession = await verifyStudentToken(studentToken);

  if (studentSession) {
    if (isLoginPath || isTeacherArea) {
      return NextResponse.redirect(new URL("/siswa", request.url));
    }
    if (isModulePath) {
      const match = pathname.match(/^\/modul\/[^/]+\/kelas-([^/]+)(?:\/|$)/);
      if (match && match[1] !== studentSession.grade) {
        return NextResponse.redirect(new URL("/siswa", request.url));
      }
    }
    return NextResponse.next();
  }

  // 3. Belum login
  if (pathname === "/login" || isStudentPath || isTeacherArea || isModulePath) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|api|media|favicon|manifest\\.webmanifest|.*\\.(?:webp|png|jpg|jpeg|svg|ico|css|js|txt|xml|woff2?)$).*)",
  ],
};
