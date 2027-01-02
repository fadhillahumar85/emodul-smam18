export const STUDENT_COOKIE = "smam18_student";
export const TEACHER_COOKIE = "smam18_teacher";
export const LEGACY_SESSION_COOKIE = "smam18_session";

export const TEACHER_MAX_AGE = 60 * 60 * 12; // 12 jam
export const STUDENT_MAX_AGE = 60 * 60 * 24 * 7; // 7 hari

export type GradeLevel = "10" | "11" | "12";
export type StaffRole = "teacher" | "admin";

export interface StudentSession {
  role: "student";
  name: string;
  grade: GradeLevel;
  exp: number;
}

export interface TeacherSession {
  role: StaffRole;
  userId: string;
  email: string;
  name: string;
  exp: number;
}

export type PortalSession = TeacherSession | StudentSession;

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(input: string): Uint8Array | null {
  try {
    const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - (normalized.length % 4)) % 4;
    const padded = normalized + "=".repeat(padLen);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

export function constantTimeEqual(a: string, b: string): boolean {
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i += 1) {
    const ca = i < a.length ? a.charCodeAt(i) : 0;
    const cb = i < b.length ? b.charCodeAt(i) : 0;
    diff |= ca ^ cb;
  }
  return diff === 0;
}

function getAuthSecret(): string | null {
  const configured = process.env.AUTH_SECRET?.trim();
  if (configured && configured.length > 0) {
    return configured;
  }
  if (process.env.NODE_ENV !== "production") {
    return "dev-only-student-cookie-key-smam18-nonprod";
  }
  return null;
}

async function computeHmacBase64Url(
  data: string,
  secret: string
): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    textEncoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    textEncoder.encode(data)
  );
  return bytesToBase64Url(new Uint8Array(signature));
}

async function signPayload(payload: object): Promise<string | null> {
  const secret = getAuthSecret();
  if (!secret) return null;

  const encodedPayload = bytesToBase64Url(
    textEncoder.encode(JSON.stringify(payload))
  );
  const signature = await computeHmacBase64Url(encodedPayload, secret);
  return `${encodedPayload}.${signature}`;
}

async function verifyAndDecodePayload<T>(
  token: string | undefined | null
): Promise<T | null> {
  if (!token || typeof token !== "string") return null;

  const secret = getAuthSecret();
  if (!secret) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encodedPayload, receivedSig] = parts;
  if (!encodedPayload || !receivedSig) return null;

  const expectedSig = await computeHmacBase64Url(encodedPayload, secret);
  if (!constantTimeEqual(receivedSig, expectedSig)) return null;

  const payloadBytes = base64UrlToBytes(encodedPayload);
  if (!payloadBytes) return null;

  try {
    return JSON.parse(textDecoder.decode(payloadBytes)) as T;
  } catch {
    return null;
  }
}

function isValidGrade(value: unknown): value is GradeLevel {
  return value === "10" || value === "11" || value === "12";
}

function isValidStaffRole(value: unknown): value is StaffRole {
  return value === "teacher" || value === "admin";
}

export async function signStudentToken(
  payload: StudentSession
): Promise<string | null> {
  return signPayload(payload);
}

export async function verifyStudentToken(
  token: string | undefined | null
): Promise<StudentSession | null> {
  const parsed = await verifyAndDecodePayload<Partial<StudentSession>>(token);
  if (!parsed || parsed.role !== "student") return null;
  if (typeof parsed.name !== "string" || parsed.name.trim().length < 2) {
    return null;
  }
  if (!isValidGrade(parsed.grade)) return null;

  const now = Math.floor(Date.now() / 1000);
  if (typeof parsed.exp !== "number" || parsed.exp <= now) {
    return null;
  }

  return {
    role: "student",
    name: parsed.name.trim(),
    grade: parsed.grade,
    exp: parsed.exp,
  };
}

export async function signTeacherToken(
  payload: TeacherSession
): Promise<string | null> {
  return signPayload(payload);
}

export async function verifyTeacherToken(
  token: string | undefined | null
): Promise<TeacherSession | null> {
  const parsed = await verifyAndDecodePayload<Partial<TeacherSession>>(token);
  if (!parsed || !isValidStaffRole(parsed.role)) return null;
  if (typeof parsed.userId !== "string" || parsed.userId.trim().length === 0) {
    return null;
  }
  if (typeof parsed.email !== "string" || parsed.email.trim().length === 0) {
    return null;
  }
  if (typeof parsed.name !== "string" || parsed.name.trim().length === 0) {
    return null;
  }

  const now = Math.floor(Date.now() / 1000);
  if (typeof parsed.exp !== "number" || parsed.exp <= now) {
    return null;
  }

  return {
    role: parsed.role,
    userId: parsed.userId.trim(),
    email: parsed.email.trim().toLowerCase(),
    name: parsed.name.trim(),
    exp: parsed.exp,
  };
}

export function buildSessionCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge,
  };
}

export function buildStudentCookieOptions(maxAge: number) {
  return buildSessionCookieOptions(maxAge);
}

export function getGradeLabel(grade: GradeLevel): string {
  if (grade === "11") return "Kelas XI";
  if (grade === "12") return "Kelas XII";
  return "Kelas X";
}

export function getGradeShort(grade: GradeLevel): string {
  if (grade === "11") return "Kls XI";
  if (grade === "12") return "Kls XII";
  return "Kls X";
}
