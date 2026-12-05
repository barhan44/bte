import rawWords from "./words.json";
import rawDialogues from "./dialogues.json";
import type { DialogueScenario, WordItem } from "../types/domain";

export const WORDS: WordItem[] = rawWords as WordItem[];
export const DIALOGUES: DialogueScenario[] =
  rawDialogues as unknown as DialogueScenario[];

export const WORDS_PER_LEVEL = 20;
export const LEVELS_PER_STAGE = 10;
export const WORDS_PER_STAGE = WORDS_PER_LEVEL * LEVELS_PER_STAGE;

export interface LevelInfo {
  id: number;
  title: string;
  subtitle: string;
  stageId: number;
  wordStart: number;
  wordEnd: number;
}

export interface StageInfo {
  id: number;
  title: string;
  description: string;
  levelStart: number;
  levelEnd: number;
  wordStart: number;
  wordEnd: number;
}

const STAGE_TITLES = [
  "Базовый минимум",
  "Повседневная база",
  "Дом и окружение",
  "Люди и действия",
  "Город и путешествия",
  "Работа и учёба",
  "Общение и мнения",
  "Точные формулировки",
  "Свободная речь",
  "Уверенный запас",
];

const STAGE_DESCRIPTIONS = [
  "Самые частые слова для первых фраз.",
  "Повседневные слова и простые действия.",
  "Дом, быт и повседневное окружение.",
  "Люди, отношения и полезные действия.",
  "Город, транспорт и путешествия.",
  "Работа, учёба и деловые ситуации.",
  "Общение, мнения и эмоции.",
  "Более точные слова для сложных тем.",
  "Свободная речь и живой английский.",
  "Уверенный запас для продвинутого уровня.",
];

export const STAGES: StageInfo[] = STAGE_TITLES.map((title, index) => {
  const id = index + 1;
  return {
    id,
    title,
    description: STAGE_DESCRIPTIONS[index] ?? "",
    levelStart: index * LEVELS_PER_STAGE + 1,
    levelEnd: (index + 1) * LEVELS_PER_STAGE,
    wordStart: index * WORDS_PER_STAGE + 1,
    wordEnd: (index + 1) * WORDS_PER_STAGE,
  };
});

export const LEVELS: LevelInfo[] = STAGES.flatMap((stage) =>
  Array.from({ length: LEVELS_PER_STAGE }, (_, offset) => {
    const id = stage.levelStart + offset;
    const wordStart = (id - 1) * WORDS_PER_LEVEL + 1;
    const wordEnd = id * WORDS_PER_LEVEL;
    return {
      id,
      title: `Слова ${wordStart}–${wordEnd}`,
      subtitle: stage.title,
      stageId: stage.id,
      wordStart,
      wordEnd,
    };
  }),
);

export function wordsForLevel(level: number): WordItem[] {
  return WORDS.filter((word) => word.level === level);
}

export function stageForLevel(level: number): StageInfo {
  const stageIndex = Math.min(
    STAGES.length - 1,
    Math.max(0, Math.ceil(level / LEVELS_PER_STAGE) - 1),
  );
  return STAGES[stageIndex] ?? STAGES[0]!;
}

export function stageInfo(stageId: number): StageInfo {
  return STAGES[stageId - 1] ?? STAGES[0]!;
}

export function levelsForStage(stageId: number): LevelInfo[] {
  return LEVELS.filter((level) => level.stageId === stageId);
}

export function wordsForStage(stageId: number): WordItem[] {
  const stage = stageInfo(stageId);
  return WORDS.filter(
    (word) => word.level >= stage.levelStart && word.level <= stage.levelEnd,
  );
}

export function levelInfo(level: number): LevelInfo {
  return LEVELS.find((item) => item.id === level) ?? LEVELS[0]!;
}
