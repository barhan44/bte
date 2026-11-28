import { useCallback, useEffect, useState } from "react";
import type { WordItem } from "../types/domain";
import { levelInfo } from "../data";
import {
  masteredCount,
  type ProgressMap,
} from "../services/storageService";
import {
  playClick,
  speakText,
} from "../services/soundService";
import { PixelIcon } from "../components/PixelIcons";
import { ProgressBar } from "../components/ProgressBar";
import { ScreenHeading } from "../components/ScreenHeading";

interface FlashcardsProps {
  level: number;
  words: WordItem[];
  progress: ProgressMap;
  onStartGallery: () => void;
  onGoHome: () => void;
}

export function Flashcards({
  level,
  words,
  progress,
  onStartGallery,
  onGoHome,
}: FlashcardsProps) {
  const [index, setIndex] = useState(0);
  const word = words[index];
  const info = levelInfo(level);
  const mastered = masteredCount(words, progress);
  const currentProgress = word ? progress[word.id] : undefined;
  const positionPercent = words.length
    ? ((index + 1) / words.length) * 100
    : 0;

  const goTo = useCallback(
    (nextIndex: number) => {
      if (nextIndex < 0 || nextIndex >= words.length) return;
      playClick();
      setIndex(nextIndex);
    },
    [words.length],
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target?.matches("input, textarea, select, [contenteditable='true']")
      ) {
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
  }, [words.length]);

  if (!word) {
    return (
      <div className="screen">
        <ScreenHeading
          kicker="Подготовка"
          title="Карточки"
          description="В этом уровне пока нет слов."
          icon="flashcards"
          onHome={onGoHome}
        />
      </div>
    );
  }

  return (
    <div className="screen flashcards-screen">
      <ScreenHeading
        kicker="Подготовка · словарь"
        title="Карточки"
        description={`Уровень ${level}: «${info.title}». Рассмотрите слово, послушайте британское произношение и запомните пример.`}
        icon="flashcards"
        onHome={onGoHome}
      >
        <span className="heading-badge">
          <PixelIcon name="check" size={12} />
          Освоено {mastered}/{words.length}
        </span>
      </ScreenHeading>

      <div className="flashcard-layout">
        <section className="flashcard-panel">
          <div className="flashcard-toolbar">
            <span className="toolbar-counter">
              Слово {String(index + 1).padStart(2, "0")} /{" "}
              {String(words.length).padStart(2, "0")}
            </span>
            <span className="toolbar-level">Уровень {level}</span>
            <span className="toolbar-divider" aria-hidden="true" />
            <span className="toolbar-transcription">
              {word.transcription}
            </span>
          </div>

          <div className="flashcard-body">
            <div className="flashcard-word-row">
              <div>
                <span className="flashcard-label">Английское слово</span>
                <h2 className="flashcard-word">{word.en}</h2>
                <span className="flashcard-transcription">
                  {word.transcription}
                </span>
              </div>
              <button
                type="button"
                className="audio-button audio-button-large"
                onClick={() => speakText(word.en)}
                aria-label={`Прослушать слово ${word.en}`}
              >
                <PixelIcon name="speaker" size={24} />
                <span>Слушать</span>
              </button>
            </div>

            <div className="translation-strip">
              <span className="translation-label">Русский</span>
              <strong>{word.ru}</strong>
            </div>

            <div className="example-block">
              <div className="example-heading">
                <span className="example-label">Пример</span>
                <button
                  type="button"
                  className="audio-button compact-audio"
                  onClick={() => speakText(word.exampleEn)}
                  aria-label="Прослушать пример на английском"
                >
                  <PixelIcon name="speaker" size={14} />
                  <span>Прослушать</span>
                </button>
              </div>
              <p className="example-en">{word.exampleEn}</p>
              <p className="example-ru">{word.exampleRu}</p>
            </div>

            <div className="flashcard-meta">
              <span>
                <PixelIcon name="medal" size={14} /> Мастерство:{" "}
                {currentProgress?.mastery ?? 0}%
              </span>
              <span>
                <PixelIcon name="target" size={14} /> Верно:{" "}
                {currentProgress?.correctCount ?? 0}
              </span>
              <span>
                <PixelIcon name="cross" size={14} /> Ошибок:{" "}
                {currentProgress?.wrongCount ?? 0}
              </span>
            </div>
          </div>

          <div className="flashcard-footer">
            <button
              type="button"
              className="app-button"
              onClick={() => goTo(index - 1)}
              disabled={index === 0}
            >
              <PixelIcon name="arrow-left" size={12} />
              Назад
            </button>
            <span className="deck-position">
              <ProgressBar
                value={positionPercent}
                label="Позиция в колоде"
                segmented
                className="slim-progress"
              />
            </span>
            <button
              type="button"
              className="app-button"
              onClick={() => goTo(index + 1)}
              disabled={index === words.length - 1}
            >
              Далее
              <PixelIcon name="arrow-right" size={12} />
            </button>
          </div>
        </section>

        <aside className="flashcard-aside">
          <fieldset className="win-group deck-panel">
            <legend>Колода уровня</legend>
            <div className="deck-stat-row">
              <span className="deck-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>
                <strong>Карточка</strong>
                <br />
                из {words.length}
              </span>
            </div>
            <p className="mobile-hint">
              Подсказка: листайте карточки клавишами ← и →.
            </p>
            <div className="word-index" aria-label="Быстрый переход к слову">
              {words.map((item, itemIndex) => {
                const mastery = progress[item.id]?.mastery ?? 0;
                const state =
                  mastery >= 80 ? "mastered" : mastery > 0 ? "learning" : "";
                return (
                  <button
                    type="button"
                    key={item.id}
                    className={`word-index-button ${state} ${itemIndex === index ? "current" : ""}`}
                    onClick={() => goTo(itemIndex)}
                    aria-label={`Карточка ${itemIndex + 1}: ${item.en}`}
                    aria-current={itemIndex === index ? "true" : undefined}
                    title={`${item.en} — ${item.ru}`}
                  >
                    {itemIndex + 1}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="win-group level-progress-panel">
            <legend>Прогресс уровня</legend>
            <div className="level-progress-heading">
              <span>Освоено</span>
              <strong>
                {mastered} / {words.length}
              </strong>
            </div>
            <ProgressBar
              value={(mastered / words.length) * 100}
              label="Освоение уровня"
            />
            <p>
              Слово становится освоенным после нескольких правильных ответов
              в тире.
            </p>
          </fieldset>

          <fieldset className="win-group current-mastery-panel">
            <legend>Текущее слово</legend>
            <div className="current-word-line">
              <strong>{word.en}</strong>
              <span>{currentProgress?.mastery ?? 0}%</span>
            </div>
            <ProgressBar
              value={currentProgress?.mastery ?? 0}
              label={`Мастерство слова ${word.en}`}
              segmented
            />
          </fieldset>

          <button
            type="button"
            className="launch-gallery-button app-button default"
            onClick={onStartGallery}
          >
            <PixelIcon name="gallery" size={24} />
            <span>
              В Тир!
              <small>Проверить слова на меткость</small>
            </span>
          </button>
        </aside>
      </div>
    </div>
  );
}
