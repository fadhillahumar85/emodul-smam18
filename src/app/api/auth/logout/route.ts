import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  buildSessionCookieOptions,
  LEGACY_SESSION_COOKIE,
  STUDENT_COOKIE,
  TEACHER_COOKIE,
} from "@/lib/portalSessionCookie";
import {
  createAbortableFetch,
  getSupabaseConfig,
  withTimeout,
} from "@/lib/supabase/server";

const LOGOUT_SIGNOUT_TIMEOUT_MS = 1_500;

interface PendingCookie {
  name: string;
  value: string;
  options: CookieOptions;
}

export async function POST() {
  const response = NextResponse.json({ ok: true });
  const cookieStore = await cookies();
  const existingCookies = cookieStore.getAll();
  const supabaseCookies = existingCookies.filter((cookie) =>
    cookie.name.startsWith("sb-")
  );

  // Hapus langsung seluruh cookie sesi portal & sb-* di response
  response.cookies.set(TEACHER_COOKIE, "", buildSessionCookieOptions(0));
  response.cookies.set(STUDENT_COOKIE, "", buildSessionCookieOptions(0));
  response.cookies.set(LEGACY_SESSION_COOKIE, "", buildSessionCookieOptions(0));
  for (const cookie of supabaseCookies) {
    response.cookies.set(cookie.name, "", buildSessionCookieOptions(0));
  }

  const config = getSupabaseConfig();
  if (config && supabaseCookies.length > 0) {
    const pendingCookies: PendingCookie[] = [];
    const abortController = new AbortController();
    const abortTimer = setTimeout(
      () => abortController.abort(),
      LOGOUT_SIGNOUT_TIMEOUT_MS
    );

    try {
      const supabase = createServerClient(config.url, config.anonKey, {
        global: {
          fetch: createAbortableFetch(abortController.signal),
        },
        cookies: {
          getAll() {
            return existingCookies;
          },
          setAll(cookiesToSet) {
            for (const item of cookiesToSet) {
              pendingCookies.push(item);
            }
          },
        },
      });
      await withTimeout(
        supabase.auth.signOut({ scope: "local" }),
        LOGOUT_SIGNOUT_TIMEOUT_MS
      );
      for (const cookie of pendingCookies) {
        response.cookies.set(cookie.name, "", {
          ...cookie.options,
          path: "/",
          maxAge: 0,
        });
      }
    } catch {
      // Tetap lanjutkan logout meskipun signOut Supabase timeout/error
    } finally {
      clearTimeout(abortTimer);
    }
  }

  return response;
}
