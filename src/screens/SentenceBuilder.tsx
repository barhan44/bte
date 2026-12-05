import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Languages,
  PenLine,
  RefreshCw,
  RotateCcw,
  Volume2,
  X,
} from "lucide-react";
import type { WordItem } from "../types/domain";
import { playClick, playMiss, speakText } from "../services/soundService";
import { AudioButton } from "../components/AudioButton";
import { PageHeader } from "../components/PageHeader";

interface SentenceBuilderProps {
  level: number;
  levelTitle: string;
  words: WordItem[];
  allWords: WordItem[];
  onGoHome: () => void;
}

interface PuzzleTile {
  key: string;
  text: string;
  source: "answer" | "extra";
}

interface Puzzle {
  word: WordItem;
  expectedSentence: string;
  tiles: PuzzleTile[];
}

type CheckResult = "idle" | "incorrect" | "correct";

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[randomIndex]] = [copy[randomIndex]!, copy[index]!];
  }
  return copy;
}

function tokenizeSentence(sentence: string): string[] {
  return sentence
    .replace(/[.,!?;:…"]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function normalizeSentence(sentence: string): string {
  return sentence
    .normalize("NFC")
    .toLocaleLowerCase("en-GB")
    .replace(/[’‘]/g, "'")
    .replace(/[^\p{L}\p{N}'\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function createPuzzle(
  levelWords: WordItem[],
  allWords: WordItem[],
  previousWordId?: number,
): Puzzle | null {
  if (levelWords.length === 0) return null;

  const candidates =
    levelWords.length > 1 && previousWordId !== undefined
      ? levelWords.filter((word) => word.id !== previousWordId)
      : levelWords;
  const word =
    candidates[Math.floor(Math.random() * candidates.length)] ??
    levelWords[0]!;
  const answerTokens = tokenizeSentence(word.exampleEn);
  const expectedWords = new Set(
    answerTokens.map((token) => normalizeSentence(token)),
  );

  const distractorCandidates = shuffle(
    allWords.filter(
      (candidate) =>
        candidate.en.length <= 30 &&
        normalizeSentence(candidate.en) !== normalizeSentence(word.en) &&
        !expectedWords.has(normalizeSentence(candidate.en)),
    ),
  ).slice(0, 2);

  const answerTiles: PuzzleTile[] = answerTokens.map((text, index) => ({
    key: `answer-${index}-${word.id}`,
    text,
    source: "answer",
  }));
  const extraTiles: PuzzleTile[] = distractorCandidates.map(
    (candidate, index) => ({
      key: `extra-${index}-${word.id}`,
      text: candidate.en,
      source: "extra",
    }),
  );

  return {
    word,
    expectedSentence: word.exampleEn,
    tiles: shuffle([...answerTiles, ...extraTiles]),
  };
}

export function SentenceBuilder({
  level,
  levelTitle,
  words,
  allWords,
  onGoHome,
}: SentenceBuilderProps) {
  const [puzzle, setPuzzle] = useState<Puzzle | null>(() =>
    createPuzzle(words, allWords),
  );
  const [chosenKeys, setChosenKeys] = useState<string[]>([]);
  const [result, setResult] = useState<CheckResult>("idle");
  const [attempts, setAttempts] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const isExpressionCourse = words.some((word) => Boolean(word.category));

  const chosenTiles = useMemo(() => {
    if (!puzzle) return [];
    return chosenKeys
      .map((key) => puzzle.tiles.find((tile) => tile.key === key))
      .filter((tile): tile is PuzzleTile => Boolean(tile));
  }, [chosenKeys, puzzle]);

  const chosenSet = useMemo(() => new Set(chosenKeys), [chosenKeys]);
  const poolTiles = puzzle
    ? puzzle.tiles.filter((tile) => !chosenSet.has(tile.key))
    : [];

  const addTile = (tile: PuzzleTile) => {
    if (result === "correct") return;
    playClick();
    setChosenKeys((current) => [...current, tile.key]);
    if (result === "incorrect") setResult("idle");
  };

  const removeTile = (tile: PuzzleTile) => {
    if (result === "correct") return;
    playClick();
    setChosenKeys((current) => current.filter((key) => key !== tile.key));
    if (result === "incorrect") setResult("idle");
  };

  const clearAnswer = () => {
    if (result === "correct") return;
    playClick();
    setChosenKeys([]);
    setResult("idle");
  };

  const checkAnswer = () => {
    if (!puzzle || chosenKeys.length === 0 || result === "correct") return;
    const attempt = chosenTiles.map((tile) => tile.text).join(" ");
    const correct =
      normalizeSentence(attempt) ===
      normalizeSentence(puzzle.expectedSentence);
    setAttempts((current) => current + 1);
    if (correct) {
      setResult("correct");
      setSolvedCount((current) => current + 1);
      speakText(puzzle.expectedSentence);
    } else {
      setResult("incorrect");
      playMiss();
    }
  };

  const nextPuzzle = () => {
    playClick();
    setPuzzle((current) =>
      createPuzzle(words, allWords, current?.word.id),
    );
    setChosenKeys([]);
    setResult("idle");
  };

  if (!puzzle) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
        <PageHeader
          icon={PenLine}
          kicker="Практика"
          title="Конструктор фраз"
          description="В этом уровне пока нет предложений."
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

  const answerIsComplete =
    chosenTiles.filter((tile) => tile.source === "answer").length ===
    puzzle.tiles.filter((tile) => tile.source === "answer").length;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader
        icon={PenLine}
        kicker={`Практика · уровень ${level} · ${levelTitle}`}
        title="Конструктор фраз"
        description={
          isExpressionCourse
            ? "Соберите английское предложение из карточек. Два фрагмента здесь лишние."
            : "Соберите английское предложение из карточек. Два слова здесь лишние."
        }
        onBack={onGoHome}
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          Собрано: {solvedCount}
        </span>
      </PageHeader>

      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-600">
            <Languages className="h-4 w-4" aria-hidden="true" />
            Переведите на английский
          </span>
          <span className="rounded-full border border-amber-200/80 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
            {isExpressionCourse ? "2 лишних фрагмента" : "2 лишних слова"}
          </span>
        </div>

        <p className="mt-4 text-xl font-semibold leading-snug tracking-tight text-slate-900 sm:text-2xl">
          {puzzle.word.exampleRu}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Соберите точный перевод из карточек ниже. Знаки препинания можно не
          ставить.
        </p>

        <div className="mt-4 flex max-w-full flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 py-1 pl-3 pr-1 text-sm">
          <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
            {isExpressionCourse ? "Выражение" : "Слово"}
          </span>
          <span className="min-w-0 break-words font-medium text-slate-700">
            {puzzle.word.en}
          </span>
          <span className="font-mono text-xs text-slate-400">
            {puzzle.word.transcription}
          </span>
          <AudioButton
            text={puzzle.word.en}
            variant="ghost"
            size="sm"
            label={`Прослушать: ${puzzle.word.en}`}
          />
        </div>

        <div
          aria-label="Ваше предложение"
          className={`mt-5 min-h-[104px] rounded-2xl border-2 border-dashed p-4 transition ${
            result === "correct"
              ? "border-emerald-300 bg-emerald-50/50"
              : result === "incorrect"
                ? "border-rose-200 bg-rose-50/40"
                : "border-slate-200 bg-slate-50/70"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Ваше предложение
            </span>
            {chosenTiles.length > 0 ? (
              <span className="text-[11px] tabular-nums text-slate-400">
                {chosenTiles.length}{" "}
                {chosenTiles.length === 1 ? "слово" : "слов"}
              </span>
            ) : null}
          </div>

          {chosenTiles.length === 0 ? (
            <p className="mt-3 text-sm text-slate-400">
              Нажимайте на карточки со словами ниже…
            </p>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              {chosenTiles.map((tile, index) => (
                <button
                  type="button"
                  key={tile.key}
                  onClick={() => removeTile(tile)}
                  disabled={result === "correct"}
                  aria-label={`Убрать слово ${tile.text} из позиции ${index + 1}`}
                  className="group inline-flex max-w-full items-center gap-1.5 break-words rounded-full border border-indigo-200 bg-white px-3.5 py-2 text-left text-sm font-medium text-slate-800 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 active:scale-95 disabled:opacity-60"
                >
                  {tile.text}
                  {result !== "correct" ? (
                    <X
                      className="h-3 w-3 text-slate-300 transition group-hover:text-rose-400"
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-500">Слова для сборки</span>
            <span className="tabular-nums text-slate-400">
              {poolTiles.length}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {poolTiles.length === 0 ? (
              <span className="text-sm text-slate-400">
                Все карточки использованы. Проверьте предложение!
              </span>
            ) : (
              poolTiles.map((tile) => (
                <button
                  type="button"
                  key={tile.key}
                  onClick={() => addTile(tile)}
                  disabled={result === "correct"}
                  className="max-w-full break-words rounded-full border border-slate-200 bg-white px-4 py-2 text-left text-sm font-medium text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 active:scale-95 disabled:opacity-50"
                >
                  {tile.text}
                </button>
              ))
            )}
          </div>
        </div>

        {result !== "idle" ? (
          <div
            aria-live="polite"
            className={`mt-6 flex items-start gap-3 rounded-2xl border p-4 animate-card-in ${
              result === "correct"
                ? "border-emerald-200 bg-emerald-50"
                : "border-rose-200 bg-rose-50"
            }`}
          >
            <span
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-white ${
                result === "correct" ? "bg-emerald-500" : "bg-rose-500"
              }`}
            >
              {result === "correct" ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <X className="h-4 w-4" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <p
                className={`text-sm font-semibold ${
                  result === "correct" ? "text-emerald-900" : "text-rose-900"
                }`}
              >
                {result === "correct"
                  ? "Отлично! Предложение собрано верно."
                  : "Пока не то. Сверьтесь с правильным порядком."}
              </p>
              <p
                className={`mt-1 text-sm leading-relaxed ${
                  result === "correct"
                    ? "text-emerald-800/90"
                    : "text-rose-800/90"
                }`}
              >
                {result === "correct"
                  ? puzzle.expectedSentence
                  : `Правильный порядок: «${puzzle.expectedSentence}»`}
              </p>
              {result === "incorrect" ? (
                <p className="mt-1 text-xs text-rose-700/80">
                  {answerIsComplete
                    ? "Все нужные карточки уже на месте — проверьте их порядок."
                    : "Проверьте, все ли карточки перевода использованы."}
                </p>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={clearAnswer}
            disabled={chosenKeys.length === 0 || result === "correct"}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 active:scale-95 disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Очистить
          </button>
          <span className="text-xs text-slate-400">
            Попыток: <span className="tabular-nums">{attempts}</span>
          </span>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            {result === "correct" ? (
              <>
                <button
                  type="button"
                  onClick={() => speakText(puzzle.expectedSentence)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 active:scale-95"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  Повторить аудио
                </button>
                <button
                  type="button"
                  onClick={nextPuzzle}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 active:scale-95"
                >
                  Следующее
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={nextPuzzle}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 active:scale-95"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  Другое
                </button>
                <button
                  type="button"
                  onClick={checkAnswer}
                  disabled={chosenKeys.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 active:scale-95 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Проверить
                </button>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
