import { NextResponse } from "next/server";
import {
  buildSessionCookieOptions,
  PORTAL_COOKIE,
  signSession,
  type GradeLevel,
} from "@/lib/portalAuth";

const STUDENT_MAX_AGE = 60 * 60 * 24 * 7; // 7 hari

function isValidGrade(value: unknown): value is GradeLevel {
  return value === "10" || value === "11" || value === "12";
}

export async function POST(request: Request) {
  let body: { name?: unknown; grade?: unknown };
  try {
    body = (await request.json()) as { name?: unknown; grade?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Data masuk tidak valid." },
      { status: 400 }
    );
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (name.length < 2 || name.length > 60) {
    return NextResponse.json(
      { error: "Nama lengkap wajib diisi (2–60 karakter)." },
      { status: 400 }
    );
  }

  if (!isValidGrade(body.grade)) {
    return NextResponse.json(
      { error: "Pilih jenjang kelas yang valid (Kelas X, XI, atau XII)." },
      { status: 400 }
    );
  }

  const token = await signSession(
    {
      role: "student",
      name,
      grade: body.grade,
      exp: Math.floor(Date.now() / 1000) + STUDENT_MAX_AGE,
    },
    { allowDevFallback: true }
  );

  if (!token) {
    return NextResponse.json(
      {
        error:
          "Autentikasi portal belum dikonfigurasi di server. Hubungi admin untuk mengatur AUTH_SECRET.",
      },
      { status: 503 }
    );
  }

  const response = NextResponse.json({ ok: true, redirect: "/siswa" });
  response.cookies.set(
    PORTAL_COOKIE,
    token,
    buildSessionCookieOptions(STUDENT_MAX_AGE)
  );
  return response;
}
