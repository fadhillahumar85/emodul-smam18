import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { STUDENT_COOKIE, verifyStudentToken } from "@/lib/studentSession";

function applySupabaseCookies(
  target: NextResponse,
  source: NextResponse
): NextResponse {
  for (const cookie of source.cookies.getAll()) {
    target.cookies.set(cookie);
  }
  return target;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  let supabaseResponse = NextResponse.next({ request });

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

  // 1. Verifikasi sesi Guru / Admin via Supabase Auth + public.profiles
  let isVerifiedStaff = false;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (supabaseUrl && supabaseAnonKey) {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          supabaseResponse = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            supabaseResponse.cookies.set(name, value, options);
          }
        },
      },
    });

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (!userError && user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (profile?.role === "teacher" || profile?.role === "admin") {
        isVerifiedStaff = true;
      }
    }
  }

  if (isVerifiedStaff) {
    if (isLoginPath || isStudentPath) {
      return applySupabaseCookies(
        NextResponse.redirect(new URL("/guru", request.url)),
        supabaseResponse
      );
    }
    return supabaseResponse;
  }

  // 2. Jika bukan Guru/Admin, periksa cookie siswa (smam18_student)
  const studentToken = request.cookies.get(STUDENT_COOKIE)?.value;
  const studentSession = await verifyStudentToken(studentToken);

  if (studentSession) {
    if (isLoginPath || isTeacherArea) {
      return applySupabaseCookies(
        NextResponse.redirect(new URL("/siswa", request.url)),
        supabaseResponse
      );
    }
    if (isModulePath) {
      const match = pathname.match(/^\/modul\/[^/]+\/kelas-([^/]+)(?:\/|$)/);
      if (match && match[1] !== studentSession.grade) {
        return applySupabaseCookies(
          NextResponse.redirect(new URL("/siswa", request.url)),
          supabaseResponse
        );
      }
    }
    return supabaseResponse;
  }

  // 3. Belum login
  if (pathname === "/login" || isStudentPath || isTeacherArea || isModulePath) {
    return applySupabaseCookies(
      NextResponse.redirect(new URL("/", request.url)),
      supabaseResponse
    );
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|api|media|favicon|manifest\\.webmanifest|.*\\.(?:webp|png|jpg|jpeg|svg|ico|css|js|txt|xml|woff2?)$).*)",
  ],
};
