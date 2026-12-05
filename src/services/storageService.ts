import type { CourseId, WordItem, WordProgress } from "../types/domain";

const STORAGE_KEYS: Record<CourseId, string> = {
  words: "myenglishisbed:progress:v1",
  expressions: "myenglishisbed:expressions-progress:v1",
};
const LEGACY_STORAGE_KEYS: Record<CourseId, string> = {
  words: "bridge-to-english:progress:v1",
  expressions: "bridge-to-english:expressions-progress:v1",
};
const SAVE_FORMAT = "myenglishisbed-save";
const LEGACY_SAVE_FORMAT = "bridge-to-english-save";
const SAVE_VERSION = 2;

export interface ProgressSaveFile {
  format: typeof SAVE_FORMAT;
  version: typeof SAVE_VERSION;
  exportedAt: string;
  progress: Record<number, WordProgress>;
  expressionsProgress: Record<number, WordProgress>;
}

export type ProgressMap = Record<number, WordProgress>;

export interface ProgressBundle {
  words: ProgressMap;
  expressions: ProgressMap;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isWordProgress(value: unknown): value is WordProgress {
  if (!isObject(value)) return false;
  return (
    typeof value.wordId === "number" &&
    Number.isFinite(value.wordId) &&
    typeof value.correctCount === "number" &&
    Number.isFinite(value.correctCount) &&
    value.correctCount >= 0 &&
    typeof value.wrongCount === "number" &&
    Number.isFinite(value.wrongCount) &&
    value.wrongCount >= 0 &&
    typeof value.mastery === "number" &&
    Number.isFinite(value.mastery) &&
    value.mastery >= 0 &&
    value.mastery <= 100 &&
    typeof value.lastReviewed === "number" &&
    Number.isFinite(value.lastReviewed)
  );
}

function sanitizeProgressMap(value: unknown): ProgressMap {
  if (!isObject(value)) {
    throw new Error("Файл сохранения не содержит карту прогресса.");
  }

  const progress: ProgressMap = {};
  for (const [key, entry] of Object.entries(value)) {
    if (!isWordProgress(entry)) {
      throw new Error(`Повреждена запись прогресса «${key}».`);
    }
    const wordId = Number(key);
    progress[Number.isFinite(wordId) ? wordId : entry.wordId] = {
      ...entry,
      correctCount: Math.floor(entry.correctCount),
      wrongCount: Math.floor(entry.wrongCount),
      mastery: Math.max(0, Math.min(100, Math.round(entry.mastery))),
    };
  }
  return progress;
}

function sanitizeOptionalMap(value: unknown): ProgressMap {
  return value === undefined ? {} : sanitizeProgressMap(value);
}

export function emptyProgress(wordId: number): WordProgress {
  return {
    wordId,
    correctCount: 0,
    wrongCount: 0,
    mastery: 0,
    lastReviewed: 0,
  };
}

export function emptyBundle(): ProgressBundle {
  return { words: {}, expressions: {} };
}

export function loadProgress(course: CourseId = "words"): ProgressMap {
  if (typeof window === "undefined") return {};
  try {
    const storageKey = STORAGE_KEYS[course];
    const currentRaw = window.localStorage.getItem(storageKey);
    const raw =
      currentRaw ??
      window.localStorage.getItem(LEGACY_STORAGE_KEYS[course]);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!isObject(parsed)) return {};
    const progress = sanitizeProgressMap(parsed);
    if (currentRaw === null) {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(progress));
      } catch {
        // Migration is best-effort; the legacy data still loads next time.
      }
    }
    return progress;
  } catch {
    return {};
  }
}

export function saveProgress(
  course: CourseId,
  progress: ProgressMap,
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEYS[course],
      JSON.stringify(progress),
    );
  } catch {
    // Storage can be unavailable in private browsing mode. The game remains playable.
  }
}

export function recordAnswer(
  progress: ProgressMap,
  wordId: number,
  correct: boolean,
  masteryDelta = 20,
): ProgressMap {
  const current = progress[wordId] ?? emptyProgress(wordId);
  const next: WordProgress = correct
    ? {
        ...current,
        correctCount: current.correctCount + 1,
        mastery: Math.min(100, current.mastery + masteryDelta),
        lastReviewed: Date.now(),
      }
    : {
        ...current,
        wrongCount: current.wrongCount + 1,
        lastReviewed: Date.now(),
      };
  return { ...progress, [wordId]: next };
}

/**
 * SRS-lite: lower priority score means study sooner. Low mastery and a high
 * number of mistakes pull a word forward; unseen words get a small nudge and
 * random jitter stops every session from opening with the same card.
 */
export function selectWordsForStudy(
  words: WordItem[],
  progress: ProgressMap,
  limit = 10,
): WordItem[] {
  return [...words]
    .map((word) => {
      const entry = progress[word.id];
      const mastery = entry?.mastery ?? 0;
      const wrongCount = entry?.wrongCount ?? 0;
      const unseenNudge = entry ? 0 : -4;
      const score =
        mastery - wrongCount * 8 + unseenNudge + Math.random() * 5;
      return { word, score };
    })
    .sort((a, b) => a.score - b.score)
    .slice(0, Math.max(1, limit))
    .map(({ word }) => word);
}

export function masteredCount(
  words: WordItem[],
  progress: ProgressMap,
): number {
  return words.filter((word) => (progress[word.id]?.mastery ?? 0) >= 80).length;
}

export function createSaveFile(bundle: ProgressBundle): ProgressSaveFile {
  return {
    format: SAVE_FORMAT,
    version: SAVE_VERSION,
    exportedAt: new Date().toISOString(),
    progress: bundle.words,
    expressionsProgress: bundle.expressions,
  };
}

export function exportProgressJSON(bundle: ProgressBundle): string {
  return JSON.stringify(createSaveFile(bundle), null, 2);
}

export function downloadProgress(bundle: ProgressBundle): void {
  const blob = new Blob([exportProgressJSON(bundle)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const date = new Date().toISOString().slice(0, 10);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `myenglishisbed-save-${date}.json`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function parseSaveFile(raw: string): ProgressBundle {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Не удалось прочитать JSON: файл повреждён.");
  }

  if (!isObject(parsed)) {
    throw new Error("Неверный формат файла сохранения.");
  }

  // Accept both the full backup envelope and a plain word progress map.
  if ("format" in parsed) {
    if (
      parsed.format !== SAVE_FORMAT &&
      parsed.format !== LEGACY_SAVE_FORMAT
    ) {
      throw new Error("Это не файл сохранения MyEnglishIsBed.");
    }
    if (typeof parsed.version !== "number" || parsed.version > SAVE_VERSION) {
      throw new Error("Версия сохранения не поддерживается.");
    }
    return {
      words: sanitizeProgressMap(parsed.progress),
      expressions: sanitizeOptionalMap(parsed.expressionsProgress),
    };
  }

  return { words: sanitizeProgressMap(parsed), expressions: {} };
}

export async function importProgressFile(
  file: File,
): Promise<ProgressBundle> {
  return parseSaveFile(await file.text());
}
