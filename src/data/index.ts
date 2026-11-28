import rawWords from "./words.json";
import rawDialogues from "./dialogues.json";
import type { DialogueScenario, WordItem } from "../types/domain";

export const WORDS: WordItem[] = rawWords as WordItem[];
export const DIALOGUES: DialogueScenario[] =
  rawDialogues as unknown as DialogueScenario[];

export interface LevelInfo {
  id: number;
  title: string;
  subtitle: string;
}

export const LEVELS: LevelInfo[] = [
  {
    id: 1,
    title: "Первые шаги",
    subtitle: "Повседневные слова, семья и город",
  },
  {
    id: 2,
    title: "В городе и в пути",
    subtitle: "Путешествия, кафе и полезные фразы",
  },
];

export function wordsForLevel(level: number): WordItem[] {
  return WORDS.filter((word) => word.level === level);
}

export function levelInfo(level: number): LevelInfo {
  return LEVELS.find((item) => item.id === level) ?? LEVELS[0]!;
}
