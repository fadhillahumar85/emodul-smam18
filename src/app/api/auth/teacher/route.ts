import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  buildSessionCookieOptions,
  LEGACY_SESSION_COOKIE,
  signTeacherToken,
  STUDENT_COOKIE,
  TEACHER_COOKIE,
  TEACHER_MAX_AGE,
} from "@/lib/portalSessionCookie";
import {
  createAbortableFetch,
  getSupabaseConfig,
  isNetworkError,
  isTimeoutError,
  withTimeout,
} from "@/lib/supabase/server";

const LOGIN_TIMEOUT_MS = 10_000;
const DENIED_SIGNOUT_TIMEOUT_MS = 2_000;

const TIMEOUT_MESSAGE =
  "Koneksi ke server autentikasi terlalu lama. Coba ulangi beberapa saat lagi.";
const NETWORK_MESSAGE =
  "Gagal terhubung ke server autentikasi. Coba ulangi beberapa saat lagi.";

interface PendingCookie {
  name: string;
  value: string;
  options: CookieOptions;
}

function logDuration(status: number, startedAt: number) {
  console.info(
    `[auth/teacher] status=${status} duration=${Date.now() - startedAt}ms`
  );
}

function isSupabaseErrorTimeout(error: {
  name?: string;
  message?: string;
  status?: number;
}): boolean {
  if (error.status === 504 || error.status === 408) return true;
  const name = (error.name ?? "").toLowerCase();
  const message = (error.message ?? "").toLowerCase();
  return (
    name === "aborterror" ||
    name === "timeouterror" ||
    message.includes("aborted") ||
    message.includes("timeout") ||
    message.includes("timed out")
  );
}

function isSupabaseErrorNetwork(error: {
  name?: string;
  message?: string;
  status?: number;
}): boolean {
  if (error.status === 502 || error.status === 503) return true;
  if (error.status === 0) return true;
  const message = (error.message ?? "").toLowerCase();
  return (
    message.includes("fetch failed") ||
    message.includes("network") ||
    message.includes("econnrefused") ||
    message.includes("enotfound") ||
    message.includes("econnreset")
  );
}

export async function POST(request: Request) {
  const startedAt = Date.now();
  const config = getSupabaseConfig();
  if (!config) {
    logDuration(503, startedAt);
    return NextResponse.json(
      { error: "Konfigurasi Supabase belum diisi di server." },
      { status: 503 }
    );
  }

  let body: { email?: unknown; password?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; password?: unknown };
  } catch {
    logDuration(400, startedAt);
    return NextResponse.json(
      { error: "Data masuk tidak valid." },
      { status: 400 }
    );
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    logDuration(400, startedAt);
    return NextResponse.json(
      { error: "Email dan password wajib diisi." },
      { status: 400 }
    );
  }

  const cookieStore = await cookies();
  const pendingCookies: PendingCookie[] = [];
  const abortController = new AbortController();
  const abortTimer = setTimeout(() => abortController.abort(), LOGIN_TIMEOUT_MS);

  const supabase = createServerClient(config.url, config.anonKey, {
    global: {
      fetch: createAbortableFetch(abortController.signal),
    },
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

  try {
    const { data: authData, error: signInError } = await withTimeout(
      supabase.auth.signInWithPassword({ email, password }),
      LOGIN_TIMEOUT_MS,
      TIMEOUT_MESSAGE
    );

    if (signInError) {
      if (isSupabaseErrorTimeout(signInError)) {
        logDuration(504, startedAt);
        return NextResponse.json({ error: TIMEOUT_MESSAGE }, { status: 504 });
      }
      if (isSupabaseErrorNetwork(signInError)) {
        logDuration(502, startedAt);
        return NextResponse.json({ error: NETWORK_MESSAGE }, { status: 502 });
      }
      logDuration(401, startedAt);
      return NextResponse.json(
        { error: "Email atau password salah." },
        { status: 401 }
      );
    }

    if (!authData.user) {
      logDuration(401, startedAt);
      return NextResponse.json(
        { error: "Email atau password salah." },
        { status: 401 }
      );
    }

    const remainingMs = Math.max(
      1_000,
      LOGIN_TIMEOUT_MS - (Date.now() - startedAt)
    );
    const profileQuery = supabase
      .from("profiles")
      .select("role, full_name, email")
      .eq("id", authData.user.id)
      .maybeSingle();

    const { data: profile, error: profileError } = await withTimeout(
      Promise.resolve(profileQuery),
      remainingMs,
      TIMEOUT_MESSAGE
    );

    if (profileError) {
      const errMessage = (profileError.message ?? "").toLowerCase();
      if (
        errMessage.includes("aborted") ||
        errMessage.includes("timeout") ||
        errMessage.includes("timed out")
      ) {
        logDuration(504, startedAt);
        return NextResponse.json({ error: TIMEOUT_MESSAGE }, { status: 504 });
      }
      if (
        errMessage.includes("fetch failed") ||
        errMessage.includes("network")
      ) {
        logDuration(502, startedAt);
        return NextResponse.json({ error: NETWORK_MESSAGE }, { status: 502 });
      }
    }

    if (
      profileError ||
      !profile ||
      (profile.role !== "teacher" && profile.role !== "admin")
    ) {
      pendingCookies.length = 0;
      try {
        await withTimeout(
          supabase.auth.signOut({ scope: "local" }),
          DENIED_SIGNOUT_TIMEOUT_MS
        );
      } catch {
        // Abaikan error/timeout signOut saat akses ditolak
      }
      const deniedResponse = NextResponse.json(
        { error: "Akun ini belum terdaftar sebagai Guru atau Admin." },
        { status: 403 }
      );
      deniedResponse.cookies.set(TEACHER_COOKIE, "", buildSessionCookieOptions(0));
      for (const cookie of pendingCookies) {
        deniedResponse.cookies.set(cookie.name, cookie.value, cookie.options);
      }
      logDuration(403, startedAt);
      return deniedResponse;
    }

    const fallbackEmail = authData.user.email ?? email;
    const verifiedEmail = (profile.email || fallbackEmail).trim().toLowerCase();
    const defaultName =
      profile.role === "admin" ? "Admin Sekolah" : "Guru SMAM 18";
    const displayName =
      (profile.full_name || "").trim() ||
      verifiedEmail.split("@")[0] ||
      defaultName;

    const teacherToken = await signTeacherToken({
      role: profile.role,
      userId: authData.user.id,
      email: verifiedEmail,
      name: displayName,
      exp: Math.floor(Date.now() / 1000) + TEACHER_MAX_AGE,
    });

    if (!teacherToken) {
      logDuration(503, startedAt);
      return NextResponse.json(
        {
          error:
            "Autentikasi guru belum dikonfigurasi di server. Hubungi admin untuk mengatur AUTH_SECRET.",
        },
        { status: 503 }
      );
    }

    const response = NextResponse.json({ ok: true, redirect: "/guru" });
    for (const cookie of pendingCookies) {
      response.cookies.set(cookie.name, cookie.value, cookie.options);
    }
    response.cookies.set(
      TEACHER_COOKIE,
      teacherToken,
      buildSessionCookieOptions(TEACHER_MAX_AGE)
    );
    // Bersihkan cookie siswa / sesi lama
    response.cookies.set(STUDENT_COOKIE, "", buildSessionCookieOptions(0));
    response.cookies.set(
      LEGACY_SESSION_COOKIE,
      "",
      buildSessionCookieOptions(0)
    );
    logDuration(200, startedAt);
    return response;
  } catch (error) {
    if (isTimeoutError(error)) {
      logDuration(504, startedAt);
      return NextResponse.json({ error: TIMEOUT_MESSAGE }, { status: 504 });
    }
    if (isNetworkError(error)) {
      logDuration(502, startedAt);
      return NextResponse.json({ error: NETWORK_MESSAGE }, { status: 502 });
    }
    logDuration(502, startedAt);
    return NextResponse.json({ error: NETWORK_MESSAGE }, { status: 502 });
  } finally {
    clearTimeout(abortTimer);
  }
}
