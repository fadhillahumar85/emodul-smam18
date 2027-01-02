import teachersData from "@/data/teachers.json";
import subjectsData from "@/data/subjects.json";
import pengukuranData from "@/data/modules/fisika/kelas-10/pengukuran.json";
import gerakDanGayaData from "@/data/modules/fisika/kelas-10/gerak-dan-gaya.json";
import kekekalanMekanikaData from "@/data/modules/fisika/kelas-10/kekekalan-mekanika.json";
import energiDanIklimData from "@/data/modules/fisika/kelas-10/energi-dan-iklim.json";
import energiTerbarukanData from "@/data/modules/fisika/kelas-10/energi-terbarukan.json";
import pemanasanGlobalData from "@/data/modules/fisika/kelas-10/pemanasan-global.json";
import type {
  ModuleData,
  SubjectEntry,
  TeacherProfile,
} from "@/types/emodul";

const LOCAL_TEACHERS = teachersData as TeacherProfile[];
const LOCAL_SUBJECTS = subjectsData as SubjectEntry[];
const LOCAL_MODULES: ModuleData[] = [
  pengukuranData as ModuleData,
  gerakDanGayaData as ModuleData,
  kekekalanMekanikaData as ModuleData,
  energiDanIklimData as ModuleData,
  energiTerbarukanData as ModuleData,
  pemanasanGlobalData as ModuleData,
];

export type DataSourceMode = "local" | "supabase";

export function getDataSource(): DataSourceMode {
  const raw = process.env.NEXT_PUBLIC_DATA_SOURCE?.trim().toLowerCase();
  if (raw === "supabase") {
    return "supabase";
  }
  return "local";
}

function assertLocalMode(): void {
  const mode = getDataSource();
  if (mode === "supabase") {
    throw new Error(
      "Mode NEXT_PUBLIC_DATA_SOURCE=supabase belum diaktifkan pada Tahap 1. Gunakan 'local' atau kosongkan variabel lingkungan."
    );
  }
}

export async function getSubjects(): Promise<SubjectEntry[]> {
  assertLocalMode();
  return [...LOCAL_SUBJECTS];
}

export async function getSubject(
  slug: string,
  grade: string
): Promise<SubjectEntry | null> {
  assertLocalMode();
  return (
    LOCAL_SUBJECTS.find(
      (item) => item.slug === slug && item.grade === grade
    ) ?? null
  );
}

export async function getModulesBySubject(
  subjectSlug: string,
  grade: string,
  options?: { includeLegacy?: boolean }
): Promise<ModuleData[]> {
  assertLocalMode();
  const includeLegacy = options?.includeLegacy ?? false;
  return LOCAL_MODULES.filter(
    (mod) =>
      mod.subjectSlug === subjectSlug &&
      mod.grade === grade &&
      (includeLegacy || !mod.legacyHiddenFromCatalog)
  ).sort((a, b) => {
    if (a.semester !== b.semester) return a.semester - b.semester;
    return a.order - b.order;
  });
}

export async function getModule(
  subjectSlug: string,
  grade: string,
  chapterId: string
): Promise<ModuleData | null> {
  assertLocalMode();
  return (
    LOCAL_MODULES.find(
      (mod) =>
        mod.subjectSlug === subjectSlug &&
        mod.grade === grade &&
        mod.id === chapterId
    ) ?? null
  );
}

export async function getAllModules(): Promise<ModuleData[]> {
  assertLocalMode();
  return [...LOCAL_MODULES].sort((a, b) => {
    if (a.subjectSlug !== b.subjectSlug) {
      return a.subjectSlug.localeCompare(b.subjectSlug);
    }
    if (a.semester !== b.semester) return a.semester - b.semester;
    return a.order - b.order;
  });
}

export async function getTeachersBySlugs(
  slugs: string[]
): Promise<TeacherProfile[]> {
  assertLocalMode();
  if (!slugs.length) return [];
  const map = new Map(LOCAL_TEACHERS.map((t) => [t.slug, t]));
  return slugs
    .map((slug) => map.get(slug))
    .filter((item): item is TeacherProfile => Boolean(item));
}

export async function getAllTeachers(): Promise<TeacherProfile[]> {
  assertLocalMode();
  return [...LOCAL_TEACHERS];
}
