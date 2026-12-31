export const STUDENT_COOKIE = "smam18_student";

export type GradeLevel = "10" | "11" | "12";

export interface StudentSession {
  role: "student";
  name: string;
  grade: GradeLevel;
  exp: number;
}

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

function getStudentSecret(): string | null {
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

function isValidGrade(value: unknown): value is GradeLevel {
  return value === "10" || value === "11" || value === "12";
}

export async function signStudentToken(
  payload: StudentSession
): Promise<string | null> {
  const secret = getStudentSecret();
  if (!secret) return null;

  const encodedPayload = bytesToBase64Url(
    textEncoder.encode(JSON.stringify(payload))
  );
  const signature = await computeHmacBase64Url(encodedPayload, secret);
  return `${encodedPayload}.${signature}`;
}

export async function verifyStudentToken(
  token: string | undefined | null
): Promise<StudentSession | null> {
  if (!token || typeof token !== "string") return null;

  const secret = getStudentSecret();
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
    const parsed = JSON.parse(
      textDecoder.decode(payloadBytes)
    ) as Partial<StudentSession>;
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
  } catch {
    return null;
  }
}

export function buildStudentCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge,
  };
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
