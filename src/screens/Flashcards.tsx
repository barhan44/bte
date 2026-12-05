import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Keyboard,
  Lightbulb,
  Target,
} from "lucide-react";
import type { WordItem } from "../types/domain";
import {
  masteredCount,
  type ProgressMap,
} from "../services/storageService";
import { playClick, speakText } from "../services/soundService";
import { AudioButton } from "../components/AudioButton";
import { ExpressionCategoryBadge } from "../components/ExpressionCategoryBadge";
import { PageHeader } from "../components/PageHeader";
import { ProgressBar } from "../components/ProgressBar";

interface FlashcardsProps {
  level: number;
  levelTitle: string;
  words: WordItem[];
  progress: ProgressMap;
  onStartGallery: () => void;
  onGoHome: () => void;
}

export function Flashcards({
  level,
  levelTitle,
  words,
  progress,
  onStartGallery,
  onGoHome,
}: FlashcardsProps) {
  const [index, setIndex] = useState(0);
  const word = words[index];
  const mastered = masteredCount(words, progress);
  const currentProgress = word ? progress[word.id] : undefined;
  const mastery = currentProgress?.mastery ?? 0;
  const isExpression = Boolean(word?.category);
  const positionPercent = words.length
    ? ((index + 1) / words.length) * 100
    : 0;
  const masteryLabel =
    mastery >= 80
      ? "Освоено"
      : mastery > 0
        ? "В процессе"
        : isExpression
          ? "Новое выражение"
          : "Новое слово";

  const goTo = useCallback(
    (nextIndex: number) => {
      if (nextIndex < 0 || nextIndex >= words.length) return;
      playClick();
      setIndex(nextIndex);
    },
    [words.length],
  );

  // Modality Principle: let learners hear each new word as it appears.
  useEffect(() => {
    if (word) speakText(word.en);
  }, [word]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (document.querySelector('[aria-modal="true"]')) return;
      const target = event.target as HTMLElement | null;
      if (
        target?.matches("input, textarea, select, [contenteditable='true']")
      ) {
        return;
      }

      if (event.key === " " || event.code === "Space") {
        event.preventDefault();
        if (word) speakText(word.en);
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setIndex((current) => {
          if (current <= 0) return current;
          playClick();
          return current - 1;
        });
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        setIndex((current) => {
          if (current >= words.length - 1) return current;
          playClick();
          return current + 1;
        });
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [word, words.length]);

  if (!word) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
        <PageHeader
          icon={BookOpen}
          kicker="Подготовка"
          title="Карточки"
          description="В этом уровне пока нет материала."
          onBack={onGoHome}
        />
        <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-slate-500">
            Выберите другой уровень на главном экране.
          </p>
          <button
            type="button"
            onClick={onGoHome}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 active:scale-95"
          >
            <ArrowLeft className="h-4 w-4" />
            К уровням
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader
        icon={BookOpen}
        kicker={`Уровень ${level} · ${levelTitle}`}
        title="Карточки"
        description={
          isExpression
            ? "Рассмотрите выражение, послушайте британское произношение и запомните живой пример."
            : "Рассмотрите слово, послушайте британское произношение и запомните пример."
        }
        onBack={onGoHome}
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
          <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Освоено {mastered} из {words.length}
        </span>
        <button
          type="button"
          onClick={onStartGallery}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 active:scale-95"
        >
          <Target className="h-4 w-4 text-slate-400" aria-hidden="true" />
          В тир
        </button>
      </PageHeader>

      <div className="mb-5 flex items-center gap-3">
        <span className="w-16 shrink-0 text-xs font-medium tabular-nums text-slate-500">
          {String(index + 1).padStart(2, "0")} /{" "}
          {String(words.length).padStart(2, "0")}
        </span>
        <ProgressBar
          value={positionPercent}
          label="Позиция в колоде"
          className="flex-1"
        />
      </div>

      <article
        key={word.id}
        className="animate-card-in rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-10"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              {isExpression ? "Английское выражение" : "Английское слово"}
            </span>
            {word.category ? (
              <ExpressionCategoryBadge category={word.category} />
            ) : null}
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${
              mastery >= 80
                ? "bg-emerald-50 text-emerald-700 ring-emerald-100"
                : mastery > 0
                  ? "bg-indigo-50 text-indigo-700 ring-indigo-100"
                  : "bg-slate-50 text-slate-500 ring-slate-100"
            }`}
          >
            {mastery >= 80 ? (
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
            ) : null}
            {masteryLabel} · {mastery}%
          </span>
        </div>

        <div className="mt-8 text-center sm:mt-10">
          <h2
            className={`break-words font-bold tracking-tight text-slate-900 ${
              isExpression
                ? "text-3xl leading-tight sm:text-4xl"
                : "text-4xl sm:text-5xl"
            }`}
          >
            {word.en}
          </h2>
          <p className="mt-3 break-words font-mono text-base text-slate-500 sm:text-lg">
            {word.transcription}
          </p>
          <p className="mt-6 text-lg text-slate-600 sm:text-xl">{word.ru}</p>

          {word.literalHint ? (
            <p className="mx-auto mt-4 flex max-w-md items-start justify-center gap-2 rounded-xl bg-amber-50/70 px-3 py-2 text-sm leading-relaxed text-amber-800">
              <Lightbulb
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              {word.literalHint}
            </p>
          ) : null}

          <div className="mt-6 flex justify-center">
            <AudioButton
              text={word.en}
              variant="solid"
              size="lg"
              withLabel
              className="shadow-sm"
            />
          </div>
        </div>

        <div className="mt-9 rounded-2xl border border-slate-100 bg-slate-50/80 p-5 sm:mt-10">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Пример
            </span>
            <AudioButton
              text={word.exampleEn}
              variant="ghost"
              size="sm"
              label="Прослушать пример на английском"
            />
          </div>
          <p className="mt-3 text-base font-medium leading-relaxed text-slate-800 sm:text-lg">
            {word.exampleEn}
          </p>
          <p className="mt-1.5 text-sm text-slate-500">{word.exampleRu}</p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-400">
          <span>Мастерство {mastery}%</span>
          <span className="h-1 w-1 rounded-full bg-slate-300" aria-hidden="true" />
          <span>Верно: {currentProgress?.correctCount ?? 0}</span>
          <span className="h-1 w-1 rounded-full bg-slate-300" aria-hidden="true" />
          <span>Ошибки: {currentProgress?.wrongCount ?? 0}</span>
        </div>
      </article>

      <div className="mt-6 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98] disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Назад
        </button>

        <p className="hidden items-center justify-center gap-2 text-xs text-slate-400 sm:flex">
          <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            <kbd className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
              Пробел
            </kbd>{" "}
            — аудио
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <kbd className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
              ←
            </kbd>
            <kbd className="ml-1 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
              →
            </kbd>{" "}
            — листать
          </span>
        </p>

        <button
          type="button"
          onClick={() => goTo(index + 1)}
          disabled={index === words.length - 1}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.98] disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
        >
          Далее
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
