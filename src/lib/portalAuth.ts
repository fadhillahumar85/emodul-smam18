export const PORTAL_COOKIE = "smam18_session";

export type AuthRole = "student" | "teacher" | "admin";
export type GradeLevel = "10" | "11" | "12";

export interface AuthSession {
  role: AuthRole;
  name: string;
  email?: string;
  grade?: GradeLevel;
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

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    textEncoder.encode(value)
  );
  const bytes = new Uint8Array(digest);
  let hex = "";
  for (let i = 0; i < bytes.length; i += 1) {
    hex += bytes[i].toString(16).padStart(2, "0");
  }
  return hex;
}

export async function verifyCredentialPair(
  inputEmail: string,
  inputPassword: string,
  expectedEmail: string,
  expectedPassword: string
): Promise<boolean> {
  const [inEmailHash, exEmailHash, inPassHash, exPassHash] = await Promise.all([
    sha256Hex(inputEmail.trim().toLowerCase()),
    sha256Hex(expectedEmail.trim().toLowerCase()),
    sha256Hex(inputPassword),
    sha256Hex(expectedPassword),
  ]);
  const emailMatch = constantTimeEqual(inEmailHash, exEmailHash);
  const passMatch = constantTimeEqual(inPassHash, exPassHash);
  return emailMatch && passMatch;
}

export function getAuthSecret(options?: {
  allowDevFallback?: boolean;
}): string | null {
  const configured = process.env.AUTH_SECRET?.trim();
  if (configured && configured.length > 0) {
    return configured;
  }
  if (options?.allowDevFallback && process.env.NODE_ENV !== "production") {
    return "dev-only-preview-signing-key-smam18-nonprod";
  }
  return null;
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    textEncoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
}

async function computeHmacBase64Url(
  data: string,
  secret: string
): Promise<string> {
  const key = await importHmacKey(secret);
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    textEncoder.encode(data)
  );
  return bytesToBase64Url(new Uint8Array(signature));
}

function isValidRole(value: unknown): value is AuthRole {
  return value === "student" || value === "teacher" || value === "admin";
}

function isValidGrade(value: unknown): value is GradeLevel {
  return value === "10" || value === "11" || value === "12";
}

export async function signSession(
  payload: AuthSession,
  options?: { allowDevFallback?: boolean }
): Promise<string | null> {
  const secret = getAuthSecret({
    allowDevFallback: options?.allowDevFallback ?? false,
  });
  if (!secret) return null;

  const encodedPayload = bytesToBase64Url(
    textEncoder.encode(JSON.stringify(payload))
  );
  const signature = await computeHmacBase64Url(encodedPayload, secret);
  return `${encodedPayload}.${signature}`;
}

export async function verifySession(
  token: string | undefined | null
): Promise<AuthSession | null> {
  if (!token || typeof token !== "string") return null;

  const secret = getAuthSecret({ allowDevFallback: true });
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
    ) as Partial<AuthSession>;
    if (!parsed || !isValidRole(parsed.role)) return null;
    if (typeof parsed.name !== "string" || parsed.name.trim().length === 0) {
      return null;
    }
    const now = Math.floor(Date.now() / 1000);
    if (typeof parsed.exp !== "number" || parsed.exp <= now) {
      return null;
    }

    if (parsed.role === "student") {
      if (!isValidGrade(parsed.grade)) return null;
      return {
        role: "student",
        name: parsed.name.trim(),
        grade: parsed.grade,
        exp: parsed.exp,
      };
    }

    return {
      role: parsed.role,
      name: parsed.name.trim(),
      email: typeof parsed.email === "string" ? parsed.email.trim() : undefined,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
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
