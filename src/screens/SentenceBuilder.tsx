import { useMemo, useState } from "react";
import type { WordItem } from "../types/domain";
import { levelInfo } from "../data";
import {
  playClick,
  playMiss,
  speakText,
} from "../services/soundService";
import { PixelIcon } from "../components/PixelIcons";
import { ScreenHeading } from "../components/ScreenHeading";

interface SentenceBuilderProps {
  level: number;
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
  const info = levelInfo(level);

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
      <div className="screen">
        <ScreenHeading
          kicker="Практика"
          title="Конструктор фраз"
          description="В этом уровне пока нет предложений."
          icon="builder"
          onHome={onGoHome}
        />
      </div>
    );
  }

  const answerIsComplete =
    chosenTiles.filter((tile) => tile.source === "answer").length ===
    puzzle.tiles.filter((tile) => tile.source === "answer").length;
  const progressHint =
    result === "correct"
      ? "Отлично! Предложение собрано верно."
      : result === "incorrect"
        ? "Пока не то. Проверьте порядок слов и верните лишние карточки."
        : "Сначала прочитайте русский перевод, затем выберите английские слова.";

  return (
    <div className="screen builder-screen">
      <ScreenHeading
        kicker="Практика · грамматика"
        title="Конструктор фраз"
        description={`Уровень ${level}: «${info.title}». Соберите английское предложение из слов — две карточки здесь лишние.`}
        icon="builder"
        onHome={onGoHome}
      >
        <span className="heading-badge">
          <PixelIcon name="check" size={12} />
          Собрано: {solvedCount}
        </span>
      </ScreenHeading>

      <div className="builder-layout">
        <section className="builder-board">
          <div className="builder-prompt">
            <div className="builder-prompt-heading">
              <span className="builder-label">
                <PixelIcon name="book" size={16} />
                Переведите на английский
              </span>
              <span className="builder-prompt-badge">2 лишних слова</span>
            </div>
            <p className="builder-ru-sentence">{puzzle.word.exampleRu}</p>
            <span className="builder-task-hint">
              Соберите точный перевод из карточек. Знаки препинания можно
              не ставить.
            </span>
          </div>

          <div
            className={`answer-slot ${result === "correct" ? "answer-correct" : ""} ${result === "incorrect" ? "answer-incorrect" : ""}`}
            aria-label="Ваше предложение"
          >
            <span className="answer-slot-label">Ваше предложение</span>
            {chosenTiles.length === 0 ? (
              <span className="answer-placeholder">
                Нажимайте на карточки со словами ниже…
              </span>
            ) : (
              <div className="answer-tiles">
                {chosenTiles.map((tile, index) => (
                  <button
                    type="button"
                    key={tile.key}
                    className="word-tile selected-tile"
                    onClick={() => removeTile(tile)}
                    disabled={result === "correct"}
                    aria-label={`Убрать слово ${tile.text} из позиции ${index + 1}`}
                  >
                    <span className="tile-index">{index + 1}</span>
                    {tile.text}
                    {result !== "correct" ? (
                      <PixelIcon name="cross" size={8} />
                    ) : null}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="pool-area">
            <div className="pool-heading">
              <span>Слова для сборки</span>
              <span className="pool-count">{poolTiles.length} шт.</span>
            </div>
            <div className="tile-pool">
              {poolTiles.length === 0 ? (
                <span className="pool-empty">
                  Все карточки использованы. Проверьте предложение!
                </span>
              ) : (
                poolTiles.map((tile) => (
                  <button
                    type="button"
                    key={tile.key}
                    className={`word-tile ${tile.source === "extra" ? "extra-tile" : ""}`}
                    onClick={() => addTile(tile)}
                    disabled={result === "correct"}
                  >
                    {tile.text}
                  </button>
                ))
              )}
            </div>
          </div>

          <div
            className={`builder-message message-${result}`}
            aria-live="polite"
          >
            <PixelIcon
              name={
                result === "correct"
                  ? "check"
                  : result === "incorrect"
                    ? "cross"
                    : "info"
              }
              size={16}
            />
            <div>
              <strong>{progressHint}</strong>
              {result === "correct" ? (
                <p className="builder-success-sentence">
                  {puzzle.expectedSentence}
                </p>
              ) : null}
              {result === "incorrect" ? (
                <p>
                  Подсказка: первое слово — «{puzzle.tiles.find((tile) => tile.key.startsWith("answer-0"))?.text ?? "…"}».
                  {answerIsComplete
                    ? " Все нужные карточки уже на месте."
                    : " Проверьте, все ли карточки перевода использованы."}
                </p>
              ) : null}
            </div>
          </div>

          <div className="builder-actions">
            <button
              type="button"
              className="app-button"
              onClick={clearAnswer}
              disabled={
                chosenKeys.length === 0 || result === "correct"
              }
            >
              <PixelIcon name="refresh" size={14} />
              Очистить
            </button>
            {result === "correct" ? (
              <button
                type="button"
                className="app-button"
                onClick={() => speakText(puzzle.expectedSentence)}
              >
                <PixelIcon name="speaker" size={14} />
                Повторить аудио
              </button>
            ) : null}
            <span className="builder-action-spacer" />
            <button
              type="button"
              className="app-button default"
              onClick={checkAnswer}
              disabled={chosenKeys.length === 0 || result === "correct"}
            >
              <PixelIcon name="check" size={14} />
              Проверить
            </button>
            <button
              type="button"
              className="app-button"
              onClick={nextPuzzle}
            >
              {result === "correct" ? "Следующее" : "Другое предложение"}
              <PixelIcon name="arrow-right" size={12} />
            </button>
          </div>
        </section>

        <aside className="builder-aside">
          <fieldset className="win-group builder-rule-panel">
            <legend>Как собрать фразу</legend>
            <ol className="builder-rules">
              <li>
                <span className="rule-number">1</span>
                Прочитайте русский перевод и вспомните английскую конструкцию.
              </li>
              <li>
                <span className="rule-number">2</span>
                Нажимайте на карточки: они будут добавляться к предложению.
              </li>
              <li>
                <span className="rule-number">3</span>
                Две карточки — лишние. Вернуть слово можно щелчком по нему в
                строке ответа.
              </li>
            </ol>
          </fieldset>

          <fieldset className="win-group word-hint-panel">
            <legend>Слово в фокусе</legend>
            <div className="focus-word-row">
              <div>
                <strong>{puzzle.word.en}</strong>
                <span>{puzzle.word.transcription}</span>
              </div>
              <button
                type="button"
                className="audio-button compact-audio"
                onClick={() => speakText(puzzle.word.en)}
                aria-label={`Прослушать слово ${puzzle.word.en}`}
              >
                <PixelIcon name="speaker" size={14} />
              </button>
            </div>
            <p>{puzzle.word.ru}</p>
            <span className="focus-word-note">
              Подсказка всегда доступна, но сначала попробуйте вспомнить
              фразу самостоятельно.
            </span>
          </fieldset>

          <fieldset className="win-group builder-stats-panel">
            <legend>Задание</legend>
            <dl className="builder-stats">
              <div>
                <dt>Собрано</dt>
                <dd>{solvedCount}</dd>
              </div>
              <div>
                <dt>Попыток</dt>
                <dd>{attempts}</dd>
              </div>
              <div>
                <dt>Лишних слов</dt>
                <dd>2</dd>
              </div>
            </dl>
          </fieldset>
        </aside>
      </div>
    </div>
  );
}
