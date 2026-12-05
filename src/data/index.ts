import rawWords from "./words.json";
import rawExpressions from "./expressions.json";
import rawDialogues from "./dialogues.json";
import type {
  CourseId,
  DialogueScenario,
  WordItem,
} from "../types/domain";

export const WORDS: WordItem[] = rawWords as WordItem[];
export const EXPRESSIONS: WordItem[] = rawExpressions as WordItem[];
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
  itemStart: number;
  itemEnd: number;
}

export interface StageInfo {
  id: number;
  title: string;
  description: string;
  levelStart: number;
  levelEnd: number;
  itemStart: number;
  itemEnd: number;
}

export interface CourseUnitForms {
  one: string;
  few: string;
  many: string;
}

export interface CourseData {
  id: CourseId;
  title: string;
  shortTitle: string;
  rangeLabel: string;
  units: CourseUnitForms;
  items: WordItem[];
  stages: StageInfo[];
  levels: LevelInfo[];
  itemsForLevel: (level: number) => WordItem[];
  itemsForStage: (stageId: number) => WordItem[];
  stageForLevel: (level: number) => StageInfo;
  stageInfo: (stageId: number) => StageInfo;
  levelsForStage: (stageId: number) => LevelInfo[];
  levelInfo: (level: number) => LevelInfo;
}

const WORD_STAGE_TITLES = [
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

const WORD_STAGE_DESCRIPTIONS = [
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

const EXPRESSION_STAGE_TITLES = [
  "Старт",
  "Первые фразы",
  "Повседневная речь",
  "Живые сочетания",
  "Уверенный темп",
  "Нюансы и идиомы",
  "Разговорный язык",
  "Сленг и эмоции",
  "Продвинутые обороты",
  "Свободное владение",
];

const EXPRESSION_STAGE_DESCRIPTIONS = [
  "Первые 200 выражений: фразовые глаголы, идиомы, сочетания и сленг.",
  "Выражения 201–400: закрепляем повседневные обороты.",
  "Выражения 401–600: расширяем запас и учимся чувствовать нюансы.",
  "Выражения 601–800: больше идиом и живых сочетаний.",
  "Выражения 801–1000: середина курса и уверенный темп.",
  "Выражения 1001–1200: сложные идиомы и точные формулировки.",
  "Выражения 1201–1400: разговорная речь и современный сленг.",
  "Выражения 1401–1600: неформальные обороты и оттенки смысла.",
  "Выражения 1601–1800: продвинутые и более редкие выражения.",
  "Выражения 1801–2000: финальный этап и свободное владение.",
];

interface CourseConfig {
  id: CourseId;
  title: string;
  shortTitle: string;
  rangeLabel: string;
  units: CourseUnitForms;
  items: WordItem[];
  stageTitles: string[];
  stageDescriptions: string[];
}

function createCourse(config: CourseConfig): CourseData {
  const stages: StageInfo[] = config.stageTitles.map((title, index) => {
    const id = index + 1;
    return {
      id,
      title,
      description: config.stageDescriptions[index] ?? "",
      levelStart: index * LEVELS_PER_STAGE + 1,
      levelEnd: (index + 1) * LEVELS_PER_STAGE,
      itemStart: index * WORDS_PER_STAGE + 1,
      itemEnd: (index + 1) * WORDS_PER_STAGE,
    };
  });

  const levels: LevelInfo[] = stages.flatMap((stage) =>
    Array.from({ length: LEVELS_PER_STAGE }, (_, offset) => {
      const id = stage.levelStart + offset;
      const itemStart = (id - 1) * WORDS_PER_LEVEL + 1;
      const itemEnd = id * WORDS_PER_LEVEL;
      return {
        id,
        title: `${config.rangeLabel} ${itemStart}–${itemEnd}`,
        subtitle: stage.title,
        stageId: stage.id,
        itemStart,
        itemEnd,
      };
    }),
  );

  const itemsForLevel = (level: number) =>
    config.items.filter((item) => item.level === level);

  const stageInfo = (stageId: number) =>
    stages[stageId - 1] ?? stages[0]!;

  const stageForLevel = (level: number) => {
    const stageIndex = Math.min(
      stages.length - 1,
      Math.max(0, Math.ceil(level / LEVELS_PER_STAGE) - 1),
    );
    return stages[stageIndex] ?? stages[0]!;
  };

  const levelsForStage = (stageId: number) =>
    levels.filter((level) => level.stageId === stageId);

  const itemsForStage = (stageId: number) => {
    const stage = stageInfo(stageId);
    return config.items.filter(
      (item) =>
        item.level >= stage.levelStart && item.level <= stage.levelEnd,
    );
  };

  const levelInfo = (level: number) =>
    levels.find((item) => item.id === level) ?? levels[0]!;

  return {
    ...config,
    stages,
    levels,
    itemsForLevel,
    itemsForStage,
    stageForLevel,
    stageInfo,
    levelsForStage,
    levelInfo,
  };
}

export const WORD_COURSE = createCourse({
  id: "words",
  title: "2000 базовых слов",
  shortTitle: "Базовые слова",
  rangeLabel: "Слова",
  units: { one: "слово", few: "слова", many: "слов" },
  items: WORDS,
  stageTitles: WORD_STAGE_TITLES,
  stageDescriptions: WORD_STAGE_DESCRIPTIONS,
});

export const EXPRESSION_COURSE = createCourse({
  id: "expressions",
  title: "2000 идиом и сленга",
  shortTitle: "Идиомы и сленг",
  rangeLabel: "Выражения",
  units: { one: "выражение", few: "выражения", many: "выражений" },
  items: EXPRESSIONS,
  stageTitles: EXPRESSION_STAGE_TITLES,
  stageDescriptions: EXPRESSION_STAGE_DESCRIPTIONS,
});

export const COURSES: Record<CourseId, CourseData> = {
  words: WORD_COURSE,
  expressions: EXPRESSION_COURSE,
};

export const COURSE_ORDER: CourseId[] = ["words", "expressions"];

export const STAGES = WORD_COURSE.stages;
export const LEVELS = WORD_COURSE.levels;
export const EXPRESSION_STAGES = EXPRESSION_COURSE.stages;
export const EXPRESSION_LEVELS = EXPRESSION_COURSE.levels;

export function wordsForLevel(level: number): WordItem[] {
  return WORD_COURSE.itemsForLevel(level);
}

export function expressionsForLevel(level: number): WordItem[] {
  return EXPRESSION_COURSE.itemsForLevel(level);
}

export function stageForLevel(level: number): StageInfo {
  return WORD_COURSE.stageForLevel(level);
}

export function stageInfo(stageId: number): StageInfo {
  return WORD_COURSE.stageInfo(stageId);
}

export function levelsForStage(stageId: number): LevelInfo[] {
  return WORD_COURSE.levelsForStage(stageId);
}

export function wordsForStage(stageId: number): WordItem[] {
  return WORD_COURSE.itemsForStage(stageId);
}

export function levelInfo(level: number): LevelInfo {
  return WORD_COURSE.levelInfo(level);
}
