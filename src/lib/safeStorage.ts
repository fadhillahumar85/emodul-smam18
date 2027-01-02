const STORAGE_PREFIX = "emodul";
export const PROGRESS_CHANGE_EVENT = "emodul:progress-change";

/** Empat tahap inti Experiential Learning (Beranda tidak dihitung sebagai tahap). */
export const CORE_STAGE_TABS = [
  "fenomena",
  "lab",
  "konsep",
  "evaluasi",
] as const;

export function countCoreStagesCompleted(visitedTabs: string[]): number {
  const unique = new Set(visitedTabs);
  let count = 0;
  for (const stage of CORE_STAGE_TABS) {
    if (unique.has(stage)) count += 1;
  }
  return count;
}

export interface ChapterProgressState {
  visitedTabs: string[];
  activeTab: string;
  hypothesis: string;
  commitment: string;
  bestQuizScore: number | null;
  updatedAt?: string;
}

function notifyProgressChange(): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent(PROGRESS_CHANGE_EVENT));
  } catch {
    // Abaikan jika lingkungan tidak mendukung CustomEvent
  }
}

export function subscribeChapterProgress(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  const handleStorage = (event: StorageEvent) => {
    if (!event.key || event.key.startsWith(`${STORAGE_PREFIX}:`)) {
      callback();
    }
  };
  const handleCustom = () => {
    callback();
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(PROGRESS_CHANGE_EVENT, handleCustom);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(PROGRESS_CHANGE_EVENT, handleCustom);
  };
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
  notifyProgressChange();
  return next;
}

export function clearSubjectProgress(
  subject: string,
  grade: string,
  chapterIds: string[]
): boolean {
  const storage = getLocalStorage();
  if (!storage) return false;

  const targetNamespaces = chapterIds.map((chapterId) =>
    buildChapterNamespace(subject, grade, chapterId)
  );
  const scopePrefix = `${STORAGE_PREFIX}:${subject}:${grade}:`;

  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < storage.length; i += 1) {
      const key = storage.key(i);
      if (!key) continue;
      const matchesChapter = targetNamespaces.some(
        (ns) => key === ns || key.startsWith(`${ns}:`)
      );
      if (matchesChapter || (chapterIds.length === 0 && key.startsWith(scopePrefix))) {
        keysToRemove.push(key);
      }
    }
    for (const key of keysToRemove) {
      removeStorageItem(key);
    }
    notifyProgressChange();
    return true;
  } catch {
    return false;
  }
}
