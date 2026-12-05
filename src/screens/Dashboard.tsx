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
  Flame,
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
  COURSES,
  COURSE_ORDER,
  WORDS_PER_LEVEL,
  type CourseUnitForms,
  type LevelInfo,
  type StageInfo,
} from "../data";
import { masteredCount, type ProgressMap } from "../services/storageService";
import { playClick } from "../services/soundService";
import type { LaunchMode } from "../types/ui";
import type { CourseId, WordItem } from "../types/domain";
import { ProgressBar } from "../components/ProgressBar";
import { ExpressionCategoryBadge } from "../components/ExpressionCategoryBadge";

interface DashboardProps {
  activeCourse: CourseId;
  selectedLevel: number;
  progress: ProgressMap;
  onCourseChange: (course: CourseId) => void;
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
  activeCourse,
  selectedLevel,
  progress,
  onCourseChange,
  onSelectLevel,
  onLaunch,
}: DashboardProps) {
  const course = COURSES[activeCourse];
  const [activeStageId, setActiveStageId] = useState(
    () => course.stageForLevel(selectedLevel).id,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveStageId(course.stageForLevel(selectedLevel).id);
  }, [course, selectedLevel]);

  const allMastered = masteredCount(course.items, progress);
  const answerStats = course.items.reduce(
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
  const inProgress = course.items.filter((word) => {
    const mastery = progress[word.id]?.mastery ?? 0;
    return mastery > 0 && mastery < 80;
  }).length;

  const stageStats = useMemo(
    () =>
      course.stages.map((stage) => {
        const stageWords = course.itemsForStage(stage.id);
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
    [course, progress],
  );

  const activeStage =
    stageStats.find((item) => item.stage.id === activeStageId) ??
    stageStats[0]!;
  const activeLevels = course.levelsForStage(activeStageId);
  const selectedStage = course.stageForLevel(selectedLevel);
  const selectedLevelInfo = course.levelInfo(selectedLevel);
  const selectedMastered = masteredCount(
    course.itemsForLevel(selectedLevel),
    progress,
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const searchMatches = useMemo(() => {
    if (!normalizedQuery) return [];

    return course.items.flatMap((word) => {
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
  }, [course, normalizedQuery]);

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
    setActiveStageId(course.stageForLevel(word.level).id);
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

  const handleCourseChange = (nextCourse: CourseId) => {
    if (nextCourse === activeCourse) return;
    playClick();
    setSearchQuery("");
    onCourseChange(nextCourse);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <header>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Ироничный тренажёр английского
        </span>
        <h1 className="mt-4 max-w-2xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          MyEnglishIsBed
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-500">
          Превращаем «my English is bed» в уверенный английский — по одной
          карточке и одной мишени за раз.
        </p>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">
          {activeCourse === "words"
            ? "2 000 самых нужных английских слов, 100 коротких уровней и 10 этапов — от первых фраз до уверенного запаса."
            : "2 000 живых идиом, фразовых глаголов, устойчивых сочетаний и повседневного сленга — 100 уровней и 10 этапов."}
        </p>
      </header>

      <section className="mt-6" aria-label="Выбор учебного курса">
        <div
          role="group"
          aria-label="Учебные курсы"
          className="grid w-full gap-1 rounded-2xl border border-slate-200/80 bg-white p-1 shadow-sm sm:grid-cols-2"
        >
          {COURSE_ORDER.map((courseId) => {
            const option = COURSES[courseId];
            const Icon = courseId === "words" ? BookOpen : Flame;
            const active = courseId === activeCourse;
            return (
              <button
                key={courseId}
                type="button"
                onClick={() => handleCourseChange(courseId)}
                aria-pressed={active}
                className={`flex min-w-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left transition active:scale-[0.99] ${
                  active
                    ? "bg-indigo-50/80 ring-1 ring-indigo-100"
                    : "hover:bg-slate-50"
                }`}
              >
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                    active
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  <Icon
                    className="h-[18px] w-[18px]"
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={`block truncate text-sm font-semibold ${
                      active ? "text-indigo-950" : "text-slate-800"
                    }`}
                  >
                    {option.title}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-slate-500">
                    {courseId === "words"
                      ? "База для повседневной речи"
                      : "Живые фразы, идиомы и сленг"}
                  </span>
                </span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums ${
                    active
                      ? "bg-white text-indigo-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {option.items.length.toLocaleString("ru-RU")}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section
        className="mt-6 grid gap-3 sm:grid-cols-3"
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
                из {course.items.length}{" "}
                {pluralizeUnits(course.units, course.items.length)}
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
                {pluralizeUnits(course.units, inProgress)}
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

      <section className="mt-6" aria-label="Поиск по курсу">
        <form
          onSubmit={handleSearchSubmit}
          className="flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-sm transition focus-within:border-indigo-300 focus-within:ring-4 focus-within:ring-indigo-500/10"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-50 text-slate-400">
            <Search className="h-4 w-4" aria-hidden="true" />
          </span>
          <label htmlFor="word-search" className="sr-only">
            {activeCourse === "words"
              ? "Поиск слова на английском или русском"
              : "Поиск выражения на английском или русском"}
          </label>
          <input
            id="word-search"
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder={
              activeCourse === "words"
                ? "Найти слово на английском или русском…"
                : "Найти выражение на английском или русском…"
            }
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
                  const wordStage = course.stageForLevel(word.level);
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
                        {word.category ? (
                          <ExpressionCategoryBadge
                            category={word.category}
                            className="mt-1"
                          />
                        ) : null}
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
              10 этапов по 200 {course.units.many}. Выберите этап, затем
              уровень.
            </p>
          </div>
          <p className="text-xs text-slate-400">
            Освоено {allMastered} из {course.items.length}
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
                  {course.rangeLabel} {stage.itemStart}–{stage.itemEnd}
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
                {activeStage.stage.description} · {course.rangeLabel}{" "}
                {activeStage.stage.itemStart}–{activeStage.stage.itemEnd}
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
                course.itemsForLevel(level.id),
                progress,
              );
              return (
                <LevelCard
                  key={level.id}
                  level={level}
                  mastered={mastered}
                  active={level.id === selectedLevel}
                  rangeLabel={course.rangeLabel}
                  rangeLabelLower={course.rangeLabel.toLowerCase()}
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
            Один уровень — всего 20 {course.units.many}. Используйте этапы,
            чтобы видеть прогресс, и поиск, чтобы мгновенно находить
            {activeCourse === "words" ? " слово" : " выражение"} в базе из
            2 000 {course.units.many}.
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
  rangeLabel: string;
  rangeLabelLower: string;
  onSelect: () => void;
}

function LevelCard({
  level,
  mastered,
  active,
  rangeLabel,
  rangeLabelLower,
  onSelect,
}: LevelCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      aria-label={`Уровень ${level.id}, ${rangeLabelLower} ${level.itemStart}–${level.itemEnd}, освоено ${mastered} из ${WORDS_PER_LEVEL}`}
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
        {rangeLabel} {level.itemStart}–{level.itemEnd}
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

function pluralizeUnits(
  units: CourseUnitForms,
  count: number,
): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return units.one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return units.few;
  }
  return units.many;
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
