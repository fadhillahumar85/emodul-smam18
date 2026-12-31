import { NextResponse } from "next/server";
import {
  buildSessionCookieOptions,
  getAuthSecret,
  PORTAL_COOKIE,
  signSession,
  verifyCredentialPair,
} from "@/lib/portalAuth";

const STAFF_MAX_AGE = 60 * 60 * 12; // 12 jam

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(request: Request) {
  const teacherEmail = process.env.TEACHER_EMAIL?.trim();
  const teacherPassword = process.env.TEACHER_PASSWORD;
  const authSecret = getAuthSecret({ allowDevFallback: false });

  if (!teacherEmail || !teacherPassword || !authSecret) {
    return NextResponse.json(
      {
        error:
          "Akses guru belum dikonfigurasi di server. Hubungi admin untuk mengatur Environment Variables.",
      },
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

  const adminEmail = process.env.ADMIN_EMAIL?.trim();
  const adminPassword = process.env.ADMIN_PASSWORD;

  const isTeacher = await verifyCredentialPair(
    email,
    password,
    teacherEmail,
    teacherPassword
  );

  let isAdmin = false;
  if (!isTeacher && adminEmail && adminPassword) {
    isAdmin = await verifyCredentialPair(
      email,
      password,
      adminEmail,
      adminPassword
    );
  }

  if (!isTeacher && !isAdmin) {
    await delay(400);
    return NextResponse.json(
      { error: "Email atau password salah." },
      { status: 401 }
    );
  }

  const role = isAdmin ? "admin" : "teacher";
  const displayName = isAdmin
    ? process.env.ADMIN_NAME?.trim() || "Admin Sekolah"
    : process.env.TEACHER_NAME?.trim() || "Guru SMAM 18";

  const token = await signSession(
    {
      role,
      name: displayName,
      email: email.toLowerCase(),
      exp: Math.floor(Date.now() / 1000) + STAFF_MAX_AGE,
    },
    { allowDevFallback: false }
  );

  if (!token) {
    return NextResponse.json(
      {
        error:
          "Akses guru belum dikonfigurasi di server. Hubungi admin untuk mengatur Environment Variables.",
      },
      { status: 503 }
    );
  }

  const response = NextResponse.json({ ok: true, redirect: "/guru" });
  response.cookies.set(
    PORTAL_COOKIE,
    token,
    buildSessionCookieOptions(STAFF_MAX_AGE)
  );
  return response;
}
