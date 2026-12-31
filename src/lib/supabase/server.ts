import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export type StaffRole = "teacher" | "admin";

export interface VerifiedTeacherSession {
  id: string;
  role: StaffRole;
  name: string;
  email: string;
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
          // Penyegaran token ditangani oleh src/proxy.ts.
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
