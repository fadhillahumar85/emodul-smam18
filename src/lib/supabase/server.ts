import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { StaffRole } from "@/lib/portalSessionCookie";

export type { StaffRole };

export interface VerifiedTeacherSession {
  id: string;
  role: StaffRole;
  name: string;
  email: string;
}

export class AuthTimeoutError extends Error {
  constructor(message = "Waktu koneksi ke server autentikasi habis.") {
    super(message);
    this.name = "AuthTimeoutError";
  }
}

export function isTimeoutError(error: unknown): boolean {
  if (!error) return false;
  if (error instanceof AuthTimeoutError) return true;
  if (error instanceof Error) {
    const name = error.name.toLowerCase();
    const msg = error.message.toLowerCase();
    return (
      name === "aborterror" ||
      name === "timeouterror" ||
      msg.includes("aborted") ||
      msg.includes("timeout") ||
      msg.includes("timed out")
    );
  }
  return false;
}

export function isNetworkError(error: unknown): boolean {
  if (!error) return false;
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    return (
      msg.includes("fetch failed") ||
      msg.includes("network") ||
      msg.includes("econnrefused") ||
      msg.includes("enotfound") ||
      msg.includes("econnreset") ||
      msg.includes("socket")
    );
  }
  return false;
}

export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  message = "Waktu koneksi ke server autentikasi habis."
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(new AuthTimeoutError(message));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export function createAbortableFetch(signal: AbortSignal): typeof fetch {
  return (input, init) => {
    if (signal.aborted) {
      return Promise.reject(new AuthTimeoutError());
    }
    const mergedSignal = init?.signal
      ? AbortSignal.any([signal, init.signal])
      : signal;
    return fetch(input, { ...init, signal: mergedSignal });
  };
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return Boolean(url && anonKey);
}

export function getSupabaseConfig(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

export async function createSupabaseServerClient() {
  const config = getSupabaseConfig();
  if (!config) return null;

  const cookieStore = await cookies();

  return createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Diabaikan saat dipanggil dari Server Component read-only.
        }
      },
    },
  });
}

export async function getVerifiedTeacherSession(): Promise<VerifiedTeacherSession | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) return null;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, full_name, email")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile) return null;
  if (profile.role !== "teacher" && profile.role !== "admin") return null;

  const fallbackEmail = user.email ?? "";
  const email = (profile.email || fallbackEmail).trim().toLowerCase();
  const defaultName = profile.role === "admin" ? "Admin Sekolah" : "Guru SMAM 18";
  const name = (profile.full_name || "").trim() || email.split("@")[0] || defaultName;

  return {
    id: user.id,
    role: profile.role,
    name,
    email,
  };
}
