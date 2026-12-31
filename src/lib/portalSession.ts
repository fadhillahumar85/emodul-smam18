import {
  readStorageJson,
  removeStorageItem,
  writeStorageJson,
} from "@/lib/safeStorage";

export type PortalRole = "student" | "teacher" | "admin";
export type GradeLevel = "10" | "11" | "12";

export interface PortalSession {
  role: PortalRole;
  name: string;
  grade?: GradeLevel;
}

export const PORTAL_SESSION_KEY = "emodul:portal-session";
export const PORTAL_SESSION_EVENT = "smam18-session-change";

export const GRADE_OPTIONS: Array<{
  value: GradeLevel;
  label: string;
  short: string;
  phase: string;
  roman: string;
}> = [
  {
    value: "10",
    label: "Kelas X",
    short: "Kls X",
    phase: "Fase E",
    roman: "X",
  },
  {
    value: "11",
    label: "Kelas XI",
    short: "Kls XI",
    phase: "Fase F",
    roman: "XI",
  },
  {
    value: "12",
    label: "Kelas XII",
    short: "Kls XII",
    phase: "Fase F",
    roman: "XII",
  },
];

export function getGradeLabel(grade: GradeLevel): string {
  return GRADE_OPTIONS.find((item) => item.value === grade)?.label ?? "Kelas X";
}

export function getGradeShort(grade: GradeLevel): string {
  return GRADE_OPTIONS.find((item) => item.value === grade)?.short ?? "Kls X";
}

function isValidRole(value: unknown): value is PortalRole {
  return value === "student" || value === "teacher" || value === "admin";
}

function isValidGrade(value: unknown): value is GradeLevel {
  return value === "10" || value === "11" || value === "12";
}

function dispatchSessionChange(): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent(PORTAL_SESSION_EVENT));
  } catch {
    // Abaikan jika browser tidak mendukung CustomEvent
  }
}

export function getPortalSession(): PortalSession | null {
  if (typeof window === "undefined") return null;
  const raw = readStorageJson<Partial<PortalSession> | null>(
    PORTAL_SESSION_KEY,
    null
  );
  if (!raw || !isValidRole(raw.role)) return null;

  const cleanName =
    typeof raw.name === "string" ? raw.name.trim() : "";

  if (raw.role === "student") {
    return {
      role: "student",
      name: cleanName || "Siswa",
      grade: isValidGrade(raw.grade) ? raw.grade : "10",
    };
  }

  return {
    role: raw.role,
    name: cleanName || (raw.role === "admin" ? "Admin" : "Guru"),
  };
}

export function setPortalSession(session: PortalSession): PortalSession | null {
  if (typeof window === "undefined") return null;
  const cleanName = session.name.trim();
  const normalized: PortalSession =
    session.role === "student"
      ? {
          role: "student",
          name: cleanName || "Siswa",
          grade: isValidGrade(session.grade) ? session.grade : "10",
        }
      : {
          role: session.role,
          name: cleanName || (session.role === "admin" ? "Admin" : "Guru"),
        };

  writeStorageJson(PORTAL_SESSION_KEY, normalized);
  dispatchSessionChange();
  return normalized;
}

export function clearPortalSession(): void {
  if (typeof window === "undefined") return;
  removeStorageItem(PORTAL_SESSION_KEY);
  dispatchSessionChange();
}

export function subscribePortalSession(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  const handleStorage = (event: StorageEvent) => {
    if (!event.key || event.key === PORTAL_SESSION_KEY) {
      callback();
    }
  };
  const handleCustom = () => {
    callback();
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(PORTAL_SESSION_EVENT, handleCustom);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(PORTAL_SESSION_EVENT, handleCustom);
  };
}
