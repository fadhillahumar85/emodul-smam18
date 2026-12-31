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

export async function POST() {
  const response = NextResponse.json({ ok: true });
  const config = getSupabaseConfig();

  if (config) {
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
    try {
      await supabase.auth.signOut();
    } catch {
      // Tetap lanjut menghapus cookie lokal
    }
    for (const cookie of pendingCookies) {
      response.cookies.set(cookie.name, cookie.value, cookie.options);
    }
  }

  response.cookies.set(STUDENT_COOKIE, "", buildStudentCookieOptions(0));
  response.cookies.set("smam18_session", "", buildStudentCookieOptions(0));
  return response;
}
