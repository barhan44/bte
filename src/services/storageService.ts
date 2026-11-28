import type { WordItem, WordProgress } from "../types/domain";

const STORAGE_KEY = "bridge-to-english:progress:v1";
const SAVE_FORMAT = "bridge-to-english-save";
const SAVE_VERSION = 1;

export interface ProgressSaveFile {
  format: typeof SAVE_FORMAT;
  version: typeof SAVE_VERSION;
  exportedAt: string;
  progress: Record<number, WordProgress>;
}

export type ProgressMap = Record<number, WordProgress>;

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

export function emptyProgress(wordId: number): WordProgress {
  return {
    wordId,
    correctCount: 0,
    wrongCount: 0,
    mastery: 0,
    lastReviewed: 0,
  };
}

export function loadProgress(): ProgressMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!isObject(parsed)) return {};
    return sanitizeProgressMap(parsed);
  } catch {
    return {};
  }
}

export function saveProgress(progress: ProgressMap): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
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

export function createSaveFile(progress: ProgressMap): ProgressSaveFile {
  return {
    format: SAVE_FORMAT,
    version: SAVE_VERSION,
    exportedAt: new Date().toISOString(),
    progress,
  };
}

export function exportProgressJSON(progress: ProgressMap): string {
  return JSON.stringify(createSaveFile(progress), null, 2);
}

export function downloadProgress(progress: ProgressMap): void {
  const blob = new Blob([exportProgressJSON(progress)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const date = new Date().toISOString().slice(0, 10);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `bridge-to-english-save-${date}.json`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function parseSaveFile(raw: string): ProgressMap {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Не удалось прочитать JSON: файл повреждён.");
  }

  if (!isObject(parsed)) {
    throw new Error("Неверный формат файла сохранения.");
  }

  // Accept both the full backup envelope and a plain progress map.
  if ("format" in parsed) {
    if (parsed.format !== SAVE_FORMAT) {
      throw new Error("Это не файл сохранения Bridge to English.");
    }
    if (typeof parsed.version !== "number" || parsed.version > SAVE_VERSION) {
      throw new Error("Версия сохранения не поддерживается.");
    }
    return sanitizeProgressMap(parsed.progress);
  }

  return sanitizeProgressMap(parsed);
}

export async function importProgressFile(
  file: File,
): Promise<ProgressMap> {
  return parseSaveFile(await file.text());
}
