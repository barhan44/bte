import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  BookOpen,
  Check,
  ChevronRight,
  GraduationCap,
  Layers,
  Lightbulb,
  MessagesSquare,
  PenLine,
  Search,
  Sparkles,
  Target,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  STAGES,
  WORDS,
  WORDS_PER_LEVEL,
  levelInfo,
  levelsForStage,
  stageForLevel,
  wordsForLevel,
  wordsForStage,
  type LevelInfo,
  type StageInfo,
} from "../data";
import { masteredCount, type ProgressMap } from "../services/storageService";
import { playClick } from "../services/soundService";
import type { LaunchMode } from "../types/ui";
import type { WordItem } from "../types/domain";
import { ProgressBar } from "../components/ProgressBar";

interface DashboardProps {
  selectedLevel: number;
  progress: ProgressMap;
  onSelectLevel: (level: number) => void;
  onLaunch: (mode: LaunchMode, level: number) => void;
}

interface ModeInfo {
  id: LaunchMode;
  label: string;
  hint: string;
  icon: LucideIcon;
}

const MODES: ModeInfo[] = [
  {
    id: "flashcards",
    label: "Карточки",
    hint: "Повторить слова",
    icon: BookOpen,
  },
  {
    id: "gallery",
    label: "Тир",
    hint: "Печать на скорость",
    icon: Target,
  },
  {
    id: "builder",
    label: "Фразы",
    hint: "Собрать предложение",
    icon: PenLine,
  },
  {
    id: "dialogues",
    label: "Диалоги",
    hint: "Ролевая практика",
    icon: MessagesSquare,
  },
];

export function Dashboard({
  selectedLevel,
  progress,
  onSelectLevel,
  onLaunch,
}: DashboardProps) {
  const [activeStageId, setActiveStageId] = useState(
    () => stageForLevel(selectedLevel).id,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveStageId(stageForLevel(selectedLevel).id);
  }, [selectedLevel]);

  const allMastered = masteredCount(WORDS, progress);
  const answerStats = WORDS.reduce(
    (totals, word) => {
      const entry = progress[word.id];
      totals.correct += entry?.correctCount ?? 0;
      totals.wrong += entry?.wrongCount ?? 0;
      return totals;
    },
    { correct: 0, wrong: 0 },
  );
  const totalAnswers = answerStats.correct + answerStats.wrong;
  const accuracy =
    totalAnswers > 0
      ? Math.round((answerStats.correct / totalAnswers) * 100)
      : null;
  const inProgress = WORDS.filter((word) => {
    const mastery = progress[word.id]?.mastery ?? 0;
    return mastery > 0 && mastery < 80;
  }).length;

  const stageStats = useMemo(
    () =>
      STAGES.map((stage) => {
        const stageWords = wordsForStage(stage.id);
        const mastered = masteredCount(stageWords, progress);
        return {
          stage,
          mastered,
          total: stageWords.length,
          percent:
            stageWords.length > 0
              ? (mastered / stageWords.length) * 100
              : 0,
        };
      }),
    [progress],
  );

  const activeStage =
    stageStats.find((item) => item.stage.id === activeStageId) ??
    stageStats[0]!;
  const activeLevels = levelsForStage(activeStageId);
  const selectedStage = stageForLevel(selectedLevel);
  const selectedLevelInfo = levelInfo(selectedLevel);
  const selectedMastered = masteredCount(
    wordsForLevel(selectedLevel),
    progress,
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const searchMatches = useMemo(() => {
    if (!normalizedQuery) return [];

    return WORDS.flatMap((word) => {
      const en = word.en.toLowerCase();
      const ru = word.ru.toLowerCase();
      let score = -1;
      if (en === normalizedQuery) score = 0;
      else if (en.startsWith(normalizedQuery)) score = 1;
      else if (ru === normalizedQuery) score = 1;
      else if (ru.startsWith(normalizedQuery)) score = 2;
      else if (en.includes(normalizedQuery)) score = 3;
      else if (ru.includes(normalizedQuery)) score = 4;
      if (score < 0) return [];
      return [{ word, score }];
    }).sort(
      (a, b) => a.score - b.score || a.word.id - b.word.id,
    );
  }, [normalizedQuery]);

  const visibleMatches = searchMatches.slice(0, 8);

  const handleStageSelect = (stage: StageInfo) => {
    playClick();
    setActiveStageId(stage.id);
    if (selectedLevel < stage.levelStart || selectedLevel > stage.levelEnd) {
      onSelectLevel(stage.levelStart);
    }
  };

  const handleLevelSelect = (level: LevelInfo) => {
    playClick();
    onSelectLevel(level.id);
  };

  const jumpToWord = (word: WordItem) => {
    playClick();
    setActiveStageId(stageForLevel(word.level).id);
    onSelectLevel(word.level);
    setSearchQuery("");
    window.setTimeout(() => {
      gridRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 80);
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (visibleMatches[0]) jumpToWord(visibleMatches[0].word);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <header>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Курс английского
        </span>
        <h1 className="mt-4 max-w-2xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Продолжайте учиться в своём темпе
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-500">
          2 000 самых нужных английских слов, 100 коротких уровней и 10 этапов
          — от первых фраз до уверенного запаса.
        </p>
      </header>

      <section
        className="mt-8 grid gap-3 sm:grid-cols-3"
        aria-label="Сводка прогресса"
      >
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
            <GraduationCap
              className="h-[18px] w-[18px]"
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">Освоено</p>
            <p className="mt-0.5 text-xl font-semibold tracking-tight text-slate-900">
              <span className="tabular-nums">{allMastered}</span>
              <span className="ml-1 text-sm font-normal text-slate-400">
                из {WORDS.length} слов
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600">
            <Layers
              className="h-[18px] w-[18px]"
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">В работе</p>
            <p className="mt-0.5 text-xl font-semibold tracking-tight text-slate-900">
              <span className="tabular-nums">{inProgress}</span>
              <span className="ml-1 text-sm font-normal text-slate-400">
                {pluralizeWords(inProgress)}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
            <Target
              className="h-[18px] w-[18px]"
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">
              Точность ответов
            </p>
            <p className="mt-0.5 text-xl font-semibold tracking-tight text-slate-900">
              <span className="tabular-nums">
                {accuracy === null ? "—" : `${accuracy}%`}
              </span>
              <span className="ml-1 text-sm font-normal text-slate-400">
                {totalAnswers > 0
                  ? pluralizeAnswers(totalAnswers)
                  : "пока нет данных"}
              </span>
            </p>
          </div>
        </div>
      </section>

      <section className="mt-6" aria-label="Поиск по словарю">
        <form
          onSubmit={handleSearchSubmit}
          className="flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-sm transition focus-within:border-indigo-300 focus-within:ring-4 focus-within:ring-indigo-500/10"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-50 text-slate-400">
            <Search className="h-4 w-4" aria-hidden="true" />
          </span>
          <label htmlFor="word-search" className="sr-only">
            Поиск слова на английском или русском
          </label>
          <input
            id="word-search"
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Найти слово на английском или русском…"
            autoComplete="off"
            spellCheck={false}
            className="h-10 min-w-0 flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => {
                playClick();
                setSearchQuery("");
              }}
              aria-label="Очистить поиск"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <span className="hidden shrink-0 pr-2 text-[11px] text-slate-400 sm:block">
              Enter — к первому
            </span>
          )}
        </form>

        {normalizedQuery ? (
          <div className="mt-2 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-2.5">
              <p className="text-xs font-medium text-slate-500">
                {searchMatches.length > 0
                  ? `Найдено: ${searchMatches.length}`
                  : "Ничего не найдено"}
              </p>
              {searchMatches.length > 8 ? (
                <p className="text-[11px] text-slate-400">
                  Показаны первые 8
                </p>
              ) : null}
            </div>

            {visibleMatches.length > 0 ? (
              <div className="max-h-80 overflow-y-auto p-1">
                {visibleMatches.map(({ word }) => {
                  const wordStage = stageForLevel(word.level);
                  return (
                    <button
                      type="button"
                      key={word.id}
                      onClick={() => jumpToWord(word)}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-50"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-indigo-50 text-[11px] font-semibold tabular-nums text-indigo-700">
                        {word.level}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline gap-x-2">
                          <span className="text-sm font-semibold text-slate-900">
                            {word.en}
                          </span>
                          <span className="font-mono text-[11px] text-slate-400">
                            {word.transcription}
                          </span>
                        </span>
                        <span className="block truncate text-xs text-slate-500">
                          {word.ru}
                        </span>
                      </span>
                      <span className="hidden shrink-0 text-right text-[11px] text-slate-400 sm:block">
                        <span className="block">Этап {wordStage.id}</span>
                        <span className="block">Уровень {word.level}</span>
                      </span>
                      <ChevronRight
                        className="h-4 w-4 shrink-0 text-slate-300"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="px-4 py-4 text-sm text-slate-500">
                Проверьте написание или попробуйте другое значение.
              </p>
            )}
          </div>
        ) : null}
      </section>

      <section className="mt-8" aria-labelledby="stages-heading">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="stages-heading"
              className="text-lg font-semibold tracking-tight text-slate-900"
            >
              Этапы обучения
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              10 этапов по 200 слов. Выберите этап, затем уровень.
            </p>
          </div>
          <p className="text-xs text-slate-400">
            Освоено {allMastered} из {WORDS.length}
          </p>
        </div>

        <div
          role="group"
          aria-label="Этапы обучения"
          className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1 lg:grid lg:grid-cols-5 lg:overflow-visible"
        >
          {stageStats.map(({ stage, mastered, total, percent }) => {
            const active = stage.id === activeStageId;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => handleStageSelect(stage)}
                aria-pressed={active}
                aria-label={`Этап ${stage.id}: ${stage.title}, освоено ${mastered} из ${total}`}
                className={`flex min-w-[176px] shrink-0 flex-col rounded-2xl border p-3 text-left shadow-sm transition active:scale-[0.99] lg:min-w-0 lg:shrink ${
                  active
                    ? "border-indigo-200 bg-indigo-50/70 ring-4 ring-indigo-500/5"
                    : "border-slate-200/80 bg-white hover:border-indigo-200 hover:bg-slate-50"
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-[0.12em] ${
                      active ? "text-indigo-600" : "text-slate-400"
                    }`}
                  >
                    Этап {stage.id}
                  </span>
                  <span className="text-[10px] font-medium tabular-nums text-slate-400">
                    {mastered}/{total}
                  </span>
                </span>
                <span className="mt-1 block truncate text-sm font-semibold text-slate-900">
                  {stage.title}
                </span>
                <span className="mt-0.5 block text-[11px] text-slate-400">
                  Слова {stage.wordStart}–{stage.wordEnd}
                </span>
                <ProgressBar
                  value={percent}
                  label={`Прогресс этапа ${stage.id}`}
                  size="sm"
                  tone={active ? "indigo" : "emerald"}
                  className="mt-2"
                />
              </button>
            );
          })}
        </div>

        <div ref={gridRef} className="mt-7 scroll-mt-24">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-600">
                Этап {activeStage.stage.id}
              </p>
              <h3 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
                {activeStage.stage.title}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                {activeStage.stage.description} · Слова{" "}
                {activeStage.stage.wordStart}–{activeStage.stage.wordEnd}
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Освоено {activeStage.mastered} из {activeStage.total}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {activeLevels.map((level) => {
              const mastered = masteredCount(
                wordsForLevel(level.id),
                progress,
              );
              return (
                <LevelCard
                  key={level.id}
                  level={level}
                  mastered={mastered}
                  active={level.id === selectedLevel}
                  onSelect={() => handleLevelSelect(level)}
                />
              );
            })}
          </div>

          <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Выбранный уровень
              </p>
              <p className="mt-1 truncate text-base font-semibold text-slate-900">
                Уровень {selectedLevel} · {selectedLevelInfo.title}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Освоено {selectedMastered} из {WORDS_PER_LEVEL} ·{" "}
                {selectedStage.title}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {MODES.map((mode) => {
                const Icon = mode.icon;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => onLaunch(mode.id, selectedLevel)}
                    title={mode.hint}
                    className="group inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-sm font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50/60 hover:text-indigo-700 active:scale-95"
                  >
                    <Icon
                      className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-indigo-600"
                      strokeWidth={1.9}
                      aria-hidden="true"
                    />
                    {mode.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="mt-8 flex flex-col gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-5 sm:flex-row sm:items-start">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-indigo-600 ring-1 ring-indigo-100">
          <Lightbulb className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-semibold text-indigo-900">
            Учитесь маленькими шагами
          </p>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            Один уровень — всего 20 слов. Используйте этапы, чтобы видеть
            прогресс, и поиск, чтобы мгновенно находить слово в базе из 2 000
            слов.
          </p>
        </div>
      </section>
    </div>
  );
}

interface LevelCardProps {
  level: LevelInfo;
  mastered: number;
  active: boolean;
  onSelect: () => void;
}

function LevelCard({ level, mastered, active, onSelect }: LevelCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      aria-label={`Уровень ${level.id}, слова ${level.wordStart}–${level.wordEnd}, освоено ${mastered} из ${WORDS_PER_LEVEL}`}
      className={`flex flex-col rounded-2xl border p-3.5 text-left shadow-sm transition active:scale-[0.98] ${
        active
          ? "border-indigo-200 bg-indigo-50/60 ring-4 ring-indigo-500/5"
          : "border-slate-200/80 bg-white hover:border-indigo-200 hover:bg-slate-50"
      }`}
    >
      <span className="flex items-center justify-between gap-2">
        <span
          className={`text-[10px] font-semibold uppercase tracking-[0.12em] ${
            active ? "text-indigo-600" : "text-slate-400"
          }`}
        >
          Уровень
        </span>
        <span
          className={`grid h-7 w-7 place-items-center rounded-lg text-xs font-bold tabular-nums ${
            active
              ? "bg-indigo-600 text-white"
              : "bg-slate-100 text-slate-500"
          }`}
        >
          {level.id}
        </span>
      </span>
      <span className="mt-2 block text-sm font-semibold text-slate-900">
        Слова {level.wordStart}–{level.wordEnd}
      </span>
      <span className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
        <span>
          {mastered} из {WORDS_PER_LEVEL}
        </span>
        {active ? (
          <Check className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
        ) : null}
      </span>
      <ProgressBar
        value={(mastered / WORDS_PER_LEVEL) * 100}
        label={`Освоение уровня ${level.id}`}
        size="sm"
        tone={mastered === WORDS_PER_LEVEL ? "emerald" : "indigo"}
        className="mt-1.5"
      />
    </button>
  );
}

function pluralizeWords(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return "слово";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return "слова";
  }
  return "слов";
}

function pluralizeAnswers(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return "ответ";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return "ответа";
  }
  return "ответов";
}
