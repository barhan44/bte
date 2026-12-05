import {
  BookOpen,
  Check,
  GraduationCap,
  Layers,
  Lightbulb,
  MessagesSquare,
  PenLine,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react";
import { LEVELS, WORDS, wordsForLevel } from "../data";
import { masteredCount, type ProgressMap } from "../services/storageService";
import { playClick } from "../services/soundService";
import type { LaunchMode } from "../types/ui";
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
          Слова, слух, порядок слов и живая речь — четыре коротких формата, и на
          каждом экране только то, что нужно сейчас.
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
                {totalAnswers > 0 ? `${totalAnswers} ответов` : "пока нет данных"}
              </span>
            </p>
          </div>
        </div>
      </section>

      <section className="mt-10" aria-labelledby="levels-heading">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="levels-heading"
              className="text-lg font-semibold tracking-tight text-slate-900"
            >
              Уровни курса
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Выберите набор слов и формат тренировки.
            </p>
          </div>
          <p className="text-xs text-slate-400">
            Слово считается освоенным при мастерстве 80% и выше
          </p>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          {LEVELS.map((level) => {
            const levelWords = wordsForLevel(level.id);
            const mastered = masteredCount(levelWords, progress);
            const percent =
              levelWords.length > 0
                ? (mastered / levelWords.length) * 100
                : 0;
            const active = selectedLevel === level.id;
            const firstId = levelWords[0]?.id;
            const lastId = levelWords[levelWords.length - 1]?.id;

            return (
              <article
                key={level.id}
                className={`flex flex-col rounded-3xl border bg-white p-5 shadow-sm transition sm:p-6 ${
                  active
                    ? "border-indigo-200 ring-4 ring-indigo-500/5"
                    : "border-slate-200/80 hover:border-slate-300"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-sm font-bold tabular-nums ${
                        active
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "bg-slate-100 text-slate-500"
                      }`}
                      aria-hidden="true"
                    >
                      {String(level.id).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate text-lg font-semibold tracking-tight text-slate-900">
                        {level.title}
                      </h3>
                      <p className="mt-0.5 line-clamp-2 text-sm text-slate-500">
                        {level.subtitle}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      onSelectLevel(level.id);
                    }}
                    aria-pressed={active}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                      active
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 text-slate-500 hover:border-indigo-200 hover:text-indigo-600"
                    }`}
                  >
                    {active ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Активен
                      </>
                    ) : (
                      "Выбрать"
                    )}
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-600">
                    Слова {firstId ?? "—"}–{lastId ?? "—"}
                  </span>
                  <span className="text-slate-400">
                    {levelWords.length} карточек
                  </span>
                </div>

                <div className="mt-5">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-slate-500">Освоено</span>
                    <span className="tabular-nums text-slate-700">
                      {mastered} из {levelWords.length}
                    </span>
                  </div>
                  <ProgressBar
                    value={percent}
                    label={`Прогресс уровня ${level.id}`}
                    className="mt-2"
                    tone={mastered === levelWords.length ? "emerald" : "indigo"}
                  />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2">
                  {MODES.map((mode) => {
                    const Icon = mode.icon;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => onLaunch(mode.id, level.id)}
                        title={mode.hint}
                        className="group flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left transition hover:border-indigo-200 hover:bg-indigo-50/60 active:scale-[0.99]"
                      >
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-50 text-slate-500 transition group-hover:bg-white group-hover:text-indigo-600">
                          <Icon
                            className="h-4 w-4"
                            strokeWidth={1.9}
                            aria-hidden="true"
                          />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-slate-800 group-hover:text-indigo-700">
                            {mode.label}
                          </span>
                          <span className="block truncate text-[11px] text-slate-400">
                            {mode.hint}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mt-8 flex flex-col gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-5 sm:flex-row sm:items-start">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-indigo-600 ring-1 ring-indigo-100">
          <Lightbulb className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-semibold text-indigo-900">
            Спокойная практика работает лучше
          </p>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            Начните с карточек, проверьте память в тире и закрепите результат в
            диалогах. Прогресс сохраняется в браузере; резервную копию можно
            скачать кнопкой в шапке.
          </p>
        </div>
      </section>
    </div>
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
