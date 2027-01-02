import { NextResponse } from "next/server";
import {
  buildSessionCookieOptions,
  LEGACY_SESSION_COOKIE,
  signStudentToken,
  STUDENT_COOKIE,
  STUDENT_MAX_AGE,
  TEACHER_COOKIE,
  type GradeLevel,
} from "@/lib/portalSessionCookie";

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

  const token = await signStudentToken({
    role: "student",
    name,
    grade: body.grade,
    exp: Math.floor(Date.now() / 1000) + STUDENT_MAX_AGE,
  });

  if (!token) {
    return NextResponse.json(
      {
        error:
          "Autentikasi siswa belum dikonfigurasi di server. Hubungi admin untuk mengatur AUTH_SECRET.",
      },
      { status: 503 }
    );
  }

  const response = NextResponse.json({ ok: true, redirect: "/siswa" });
  response.cookies.set(
    STUDENT_COOKIE,
    token,
    buildSessionCookieOptions(STUDENT_MAX_AGE)
  );
  // Pastikan cookie guru/sesi lama dibersihkan saat masuk sebagai siswa
  response.cookies.set(TEACHER_COOKIE, "", buildSessionCookieOptions(0));
  response.cookies.set(LEGACY_SESSION_COOKIE, "", buildSessionCookieOptions(0));
  return response;
}
