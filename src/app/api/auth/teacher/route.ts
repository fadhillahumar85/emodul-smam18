import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  buildStudentCookieOptions,
  STUDENT_COOKIE,
} from "@/lib/studentSession";
import { getSupabaseConfig } from "@/lib/supabase/server";

interface PendingCookie {
  name: string;
  value: string;
  options: CookieOptions;
}

export async function POST(request: Request) {
  const config = getSupabaseConfig();
  if (!config) {
    return NextResponse.json(
      { error: "Konfigurasi Supabase belum diisi di server." },
      { status: 503 }
    );
  }

  let body: { email?: unknown; password?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; password?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Data masuk tidak valid." },
      { status: 400 }
    );
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email dan password wajib diisi." },
      { status: 400 }
    );
  }

  const cookieStore = await cookies();
  const pendingCookies: PendingCookie[] = [];

  const supabase = createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        for (const item of cookiesToSet) {
          pendingCookies.push(item);
        }
      },
    },
  });

  const { data: authData, error: signInError } =
    await supabase.auth.signInWithPassword({ email, password });

  if (signInError || !authData.user) {
    return NextResponse.json(
      { error: "Email atau password salah." },
      { status: 401 }
    );
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, full_name, email")
    .eq("id", authData.user.id)
    .maybeSingle();

  if (
    profileError ||
    !profile ||
    (profile.role !== "teacher" && profile.role !== "admin")
  ) {
    pendingCookies.length = 0;
    await supabase.auth.signOut();
    const deniedResponse = NextResponse.json(
      { error: "Akun ini belum terdaftar sebagai Guru atau Admin." },
      { status: 403 }
    );
    for (const cookie of pendingCookies) {
      deniedResponse.cookies.set(cookie.name, cookie.value, cookie.options);
    }
    return deniedResponse;
  }

  const response = NextResponse.json({ ok: true, redirect: "/guru" });
  for (const cookie of pendingCookies) {
    response.cookies.set(cookie.name, cookie.value, cookie.options);
  }
  // Bersihkan cookie siswa bila sebelumnya pernah masuk sebagai siswa
  response.cookies.set(STUDENT_COOKIE, "", buildStudentCookieOptions(0));
  return response;
}
