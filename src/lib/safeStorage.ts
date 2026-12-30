const STORAGE_PREFIX = "emodul";

export interface ChapterProgressState {
  visitedTabs: string[];
  activeTab: string;
  hypothesis: string;
  commitment: string;
  bestQuizScore: number | null;
  updatedAt?: string;
}

export function buildChapterNamespace(
  subject: string,
  grade: string,
  chapterId: string
): string {
  return `${STORAGE_PREFIX}:${subject}:${grade}:${chapterId}`;
}

export function buildChapterKey(
  subject: string,
  grade: string,
  chapterId: string,
  suffix: string
): string {
  return `${buildChapterNamespace(subject, grade, chapterId)}:${suffix}`;
}

function getLocalStorage(): Storage | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readStorageItem(key: string): string | null {
  const storage = getLocalStorage();
  if (!storage) return null;
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorageItem(key: string, value: string): boolean {
  const storage = getLocalStorage();
  if (!storage) return false;
  try {
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function removeStorageItem(key: string): boolean {
  const storage = getLocalStorage();
  if (!storage) return false;
  try {
    storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function readStorageJson<T>(key: string, fallback: T): T {
  const raw = readStorageItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorageJson<T>(key: string, value: T): boolean {
  try {
    return writeStorageItem(key, JSON.stringify(value));
  } catch {
    return false;
  }
}

export const DEFAULT_CHAPTER_PROGRESS: ChapterProgressState = {
  visitedTabs: ["beranda"],
  activeTab: "beranda",
  hypothesis: "",
  commitment: "",
  bestQuizScore: null,
};

export function readChapterProgress(
  subject: string,
  grade: string,
  chapterId: string
): ChapterProgressState {
  const key = buildChapterNamespace(subject, grade, chapterId);
  const stored = readStorageJson<Partial<ChapterProgressState>>(key, {});
  return {
    visitedTabs: Array.isArray(stored.visitedTabs)
      ? stored.visitedTabs
      : ["beranda"],
    activeTab: typeof stored.activeTab === "string" ? stored.activeTab : "beranda",
    hypothesis: typeof stored.hypothesis === "string" ? stored.hypothesis : "",
    commitment: typeof stored.commitment === "string" ? stored.commitment : "",
    bestQuizScore:
      typeof stored.bestQuizScore === "number" ? stored.bestQuizScore : null,
    updatedAt: stored.updatedAt,
  };
}

export function writeChapterProgress(
  subject: string,
  grade: string,
  chapterId: string,
  patch: Partial<ChapterProgressState>
): ChapterProgressState {
  const current = readChapterProgress(subject, grade, chapterId);
  const next: ChapterProgressState = {
    ...current,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  const key = buildChapterNamespace(subject, grade, chapterId);
  writeStorageJson(key, next);
  return next;
}
