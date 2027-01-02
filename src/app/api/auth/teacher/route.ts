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
  AuthTimeoutError,
  createAbortableFetch,
  getSupabaseConfig,
  isNetworkError,
  isTimeoutError,
  withTimeout,
} from "@/lib/supabase/server";

const LOGIN_TIMEOUT_MS = 8_000;
const DENIED_SIGNOUT_TIMEOUT_MS = 1_500;

const TIMEOUT_MESSAGE =
  "Koneksi ke server autentikasi terlalu lama (melebihi 8 detik). Coba ulangi beberapa saat lagi.";
const NETWORK_MESSAGE =
  "Gagal terhubung ke server autentikasi. Coba ulangi beberapa saat lagi.";

interface PendingCookie {
  name: string;
  value: string;
  options: CookieOptions;
}

interface AuthTiming {
  signinMs: number;
  profileMs: number;
  totalMs: number;
}

function attachTimingHeaders(
  response: NextResponse,
  status: number,
  startedAt: number,
  signinMs: number,
  profileMs: number
): NextResponse {
  const timing: AuthTiming = {
    signinMs,
    profileMs,
    totalMs: Date.now() - startedAt,
  };
  response.headers.set(
    "Server-Timing",
    `signin;dur=${timing.signinMs}, profile;dur=${timing.profileMs}, total;dur=${timing.totalMs}`
  );
  response.headers.set(
    "X-Auth-Timing",
    `signin_ms=${timing.signinMs};profile_ms=${timing.profileMs};total_ms=${timing.totalMs}`
  );
  response.headers.set("Cache-Control", "no-store");
  console.info(
    `[auth/teacher] status=${status} signin_ms=${timing.signinMs} profile_ms=${timing.profileMs} total_ms=${timing.totalMs}`
  );
  return response;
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
  let signinMs = 0;
  let profileMs = 0;

  const config = getSupabaseConfig();
  if (!config) {
    return attachTimingHeaders(
      NextResponse.json(
        { error: "Konfigurasi Supabase belum diisi di server." },
        { status: 503 }
      ),
      503,
      startedAt,
      signinMs,
      profileMs
    );
  }

  let body: { email?: unknown; password?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; password?: unknown };
  } catch {
    return attachTimingHeaders(
      NextResponse.json(
        { error: "Data masuk tidak valid." },
        { status: 400 }
      ),
      400,
      startedAt,
      signinMs,
      profileMs
    );
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return attachTimingHeaders(
      NextResponse.json(
        { error: "Email dan password wajib diisi." },
        { status: 400 }
      ),
      400,
      startedAt,
      signinMs,
      profileMs
    );
  }

  const cookieStore = await cookies();
  const pendingCookies: PendingCookie[] = [];
  const abortController = new AbortController();
  const abortTimer = setTimeout(
    () => abortController.abort(new AuthTimeoutError(TIMEOUT_MESSAGE)),
    LOGIN_TIMEOUT_MS
  );

  const supabase = createServerClient(config.url, config.anonKey, {
    db: {
      // Cegah retry otomatis PostgREST (default 3x backoff eksponensial) saat login
      retry: false,
    },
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
    const signInStart = Date.now();
    const { data: authData, error: signInError } =
      await supabase.auth.signInWithPassword({ email, password });
    signinMs = Date.now() - signInStart;

    if (abortController.signal.aborted) {
      return attachTimingHeaders(
        NextResponse.json({ error: TIMEOUT_MESSAGE }, { status: 504 }),
        504,
        startedAt,
        signinMs,
        profileMs
      );
    }

    if (signInError) {
      if (isSupabaseErrorTimeout(signInError)) {
        return attachTimingHeaders(
          NextResponse.json({ error: TIMEOUT_MESSAGE }, { status: 504 }),
          504,
          startedAt,
          signinMs,
          profileMs
        );
      }
      if (isSupabaseErrorNetwork(signInError)) {
        return attachTimingHeaders(
          NextResponse.json({ error: NETWORK_MESSAGE }, { status: 502 }),
          502,
          startedAt,
          signinMs,
          profileMs
        );
      }
      return attachTimingHeaders(
        NextResponse.json(
          { error: "Email atau password salah." },
          { status: 401 }
        ),
        401,
        startedAt,
        signinMs,
        profileMs
      );
    }

    if (!authData.user) {
      return attachTimingHeaders(
        NextResponse.json(
          { error: "Email atau password salah." },
          { status: 401 }
        ),
        401,
        startedAt,
        signinMs,
        profileMs
      );
    }

    const profileStart = Date.now();
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role, full_name, email")
      .eq("id", authData.user.id)
      .abortSignal(abortController.signal)
      .maybeSingle();
    profileMs = Date.now() - profileStart;

    if (abortController.signal.aborted) {
      return attachTimingHeaders(
        NextResponse.json({ error: TIMEOUT_MESSAGE }, { status: 504 }),
        504,
        startedAt,
        signinMs,
        profileMs
      );
    }

    if (profileError) {
      const errMessage = (profileError.message ?? "").toLowerCase();
      if (
        errMessage.includes("aborted") ||
        errMessage.includes("timeout") ||
        errMessage.includes("timed out")
      ) {
        return attachTimingHeaders(
          NextResponse.json({ error: TIMEOUT_MESSAGE }, { status: 504 }),
          504,
          startedAt,
          signinMs,
          profileMs
        );
      }
      if (
        errMessage.includes("fetch failed") ||
        errMessage.includes("network")
      ) {
        return attachTimingHeaders(
          NextResponse.json({ error: NETWORK_MESSAGE }, { status: 502 }),
          502,
          startedAt,
          signinMs,
          profileMs
        );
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
      return attachTimingHeaders(
        deniedResponse,
        403,
        startedAt,
        signinMs,
        profileMs
      );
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
      return attachTimingHeaders(
        NextResponse.json(
          {
            error:
              "Autentikasi guru belum dikonfigurasi di server. Hubungi admin untuk mengatur AUTH_SECRET.",
          },
          { status: 503 }
        ),
        503,
        startedAt,
        signinMs,
        profileMs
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
    // Bersihkan cookie siswa / sesi lama agar tidak bentrok
    response.cookies.set(STUDENT_COOKIE, "", buildSessionCookieOptions(0));
    response.cookies.set(
      LEGACY_SESSION_COOKIE,
      "",
      buildSessionCookieOptions(0)
    );
    return attachTimingHeaders(response, 200, startedAt, signinMs, profileMs);
  } catch (error) {
    if (abortController.signal.aborted || isTimeoutError(error)) {
      return attachTimingHeaders(
        NextResponse.json({ error: TIMEOUT_MESSAGE }, { status: 504 }),
        504,
        startedAt,
        signinMs,
        profileMs
      );
    }
    if (isNetworkError(error)) {
      return attachTimingHeaders(
        NextResponse.json({ error: NETWORK_MESSAGE }, { status: 502 }),
        502,
        startedAt,
        signinMs,
        profileMs
      );
    }
    return attachTimingHeaders(
      NextResponse.json({ error: NETWORK_MESSAGE }, { status: 502 }),
      502,
      startedAt,
      signinMs,
      profileMs
    );
  } finally {
    clearTimeout(abortTimer);
  }
}
