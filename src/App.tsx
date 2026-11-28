import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { DIALOGUES, WORDS, levelInfo, wordsForLevel } from "./data";
import {
  downloadProgress,
  importProgressFile,
  loadProgress,
  masteredCount,
  recordAnswer,
  saveProgress,
  type ProgressMap,
} from "./services/storageService";
import {
  playClick,
  stopSpeaking,
} from "./services/soundService";
import type { LaunchMode, ScreenId, StatusNotice } from "./types/ui";
import { BrandMark, PixelIcon } from "./components/PixelIcons";
import { MenuBar } from "./components/MenuBar";
import { RetroModal } from "./components/RetroModal";
import { Dashboard } from "./screens/Dashboard";
import { Flashcards } from "./screens/Flashcards";
import { ShootingGallery } from "./screens/ShootingGallery";
import { SentenceBuilder } from "./screens/SentenceBuilder";
import { Dialogues } from "./screens/Dialogues";

const TABS: Array<{ id: ScreenId; label: string }> = [
  { id: "dashboard", label: "Главное меню" },
  { id: "flashcards", label: "Карточки" },
  { id: "gallery", label: "Тир" },
  { id: "builder", label: "Фразы" },
  { id: "dialogues", label: "Диалоги" },
];

export default function App() {
  const [screen, setScreen] = useState<ScreenId>("dashboard");
  const [selectedLevel, setSelectedLevel] = useState(1);
  const [progress, setProgress] = useState<ProgressMap>(() => loadProgress());
  const [notice, setNotice] = useState<StatusNotice | null>(null);
  const [showAbout, setShowAbout] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const progressMountedRef = useRef(false);

  useEffect(() => {
    if (!progressMountedRef.current) {
      progressMountedRef.current = true;
      return;
    }
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(null), 8000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const navigate = useCallback((target: ScreenId) => {
    playClick();
    stopSpeaking();
    setScreen(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleLaunch = useCallback(
    (mode: LaunchMode) => {
      navigate(mode);
    },
    [navigate],
  );

  const handleGoHome = useCallback(() => {
    navigate("dashboard");
  }, [navigate]);

  const handleAnswer = useCallback((wordId: number, correct: boolean) => {
    setProgress((current) => recordAnswer(current, wordId, correct));
  }, []);

  const handleExport = () => {
    playClick();
    downloadProgress(progress);
    setNotice({
      kind: "success",
      text: "Файл сохранения скачан. Храните его в надёжном месте.",
    });
  };

  const requestImport = () => {
    playClick();
    fileInputRef.current?.click();
  };

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const imported = await importProgressFile(file);
      setProgress(imported);
      const mastered = masteredCount(WORDS, imported);
      setNotice({
        kind: "success",
        text: `Сохранение загружено: ${mastered} слов освоено, ${Object.keys(imported).length} записей восстановлено.`,
      });
      navigate("dashboard");
    } catch (error) {
      setNotice({
        kind: "error",
        text:
          error instanceof Error
            ? error.message
            : "Не удалось импортировать сохранение.",
      });
      navigate("dashboard");
    } finally {
      event.target.value = "";
    }
  };

  const levelWords = wordsForLevel(selectedLevel);
  const allMastered = masteredCount(WORDS, progress);
  const activeInfo = levelInfo(selectedLevel);

  return (
    <div className="desktop">
      <div className="desktop-glow" aria-hidden="true" />

      <div className="app-window window">
        <div className="title-bar app-title-bar">
          <div className="title-bar-text">
            <span className="title-launcher-mark">
              <BrandMark size={18} />
            </span>
            Bridge to English 98 — Английский шаг за шагом
          </div>
          <div className="title-bar-controls" aria-hidden="true">
            <button
              type="button"
              className="minimize"
              aria-label="Свернуть"
              disabled
            />
            <button
              type="button"
              className="maximize"
              aria-label="Развернуть"
              disabled
            />
            <button
              type="button"
              className="close"
              aria-label="Закрыть"
              disabled
            />
          </div>
        </div>

        <MenuBar
          onNavigate={navigate}
          onExport={handleExport}
          onImport={requestImport}
          onShowAbout={() => {
            playClick();
            setShowAbout(true);
          }}
        />

        <menu className="app-tabs" role="tablist" aria-label="Разделы игры">
          {TABS.map((tab) => (
            <li
              key={tab.id}
              role="tab"
              aria-selected={screen === tab.id}
              aria-controls={`panel-${tab.id}`}
              id={`tab-${tab.id}`}
            >
              <a
                href={`#${tab.id}`}
                className="app-tab-link"
                onClick={(event) => {
                  event.preventDefault();
                  if (screen !== tab.id) navigate(tab.id);
                }}
              >
                {tab.label}
              </a>
            </li>
          ))}
        </menu>

        <main
          className="app-main"
          id={`panel-${screen}`}
          role="tabpanel"
          aria-labelledby={`tab-${screen}`}
          tabIndex={-1}
        >
          {screen === "dashboard" ? (
            <Dashboard
              selectedLevel={selectedLevel}
              progress={progress}
              notice={notice}
              onSelectLevel={setSelectedLevel}
              onLaunch={handleLaunch}
              onExport={handleExport}
              onRequestImport={requestImport}
            />
          ) : null}

          {screen === "flashcards" ? (
            <Flashcards
              key={`flashcards-${selectedLevel}`}
              level={selectedLevel}
              words={levelWords}
              progress={progress}
              onStartGallery={() => navigate("gallery")}
              onGoHome={handleGoHome}
            />
          ) : null}

          {screen === "gallery" ? (
            <ShootingGallery
              key={`gallery-${selectedLevel}`}
              level={selectedLevel}
              words={levelWords}
              allWords={WORDS}
              progress={progress}
              onAnswer={handleAnswer}
              onGoHome={handleGoHome}
            />
          ) : null}

          {screen === "builder" ? (
            <SentenceBuilder
              key={`builder-${selectedLevel}`}
              level={selectedLevel}
              words={levelWords}
              allWords={WORDS}
              onGoHome={handleGoHome}
            />
          ) : null}

          {screen === "dialogues" ? (
            <Dialogues onGoHome={handleGoHome} />
          ) : null}
        </main>

        <div className="status-bar app-status-bar">
          <p className="status-bar-field status-ready">
            <span className="status-led" aria-hidden="true" />
            Готово
          </p>
          <p className="status-bar-field">
            Уровень {selectedLevel} · {activeInfo.title}
          </p>
          <p className="status-bar-field">
            Освоено {allMastered} / {WORDS.length}
          </p>
          <p className="status-bar-field status-brand">
            <PixelIcon name="speaker" size={12} />
            Британский английский
          </p>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        className="visually-hidden"
        onChange={handleImport}
        tabIndex={-1}
        aria-hidden="true"
      />

      {showAbout ? (
        <RetroModal
          title="О программе"
          icon="info"
          onClose={() => setShowAbout(false)}
          actions={
            <button
              type="button"
              className="app-button default"
              onClick={() => {
                playClick();
                setShowAbout(false);
              }}
            >
              Закрыть
            </button>
          }
        >
          <div className="about-hero">
            <BrandMark size={64} />
            <div>
              <h2>Bridge to English 98</h2>
              <p>Интерактивный тренажёр английского языка</p>
              <span>Версия 1.0 · учебное издание</span>
            </div>
          </div>
          <div className="about-copy">
            <p>
              Небольшая дань уважения обучающим играм конца девяностых:
              карточки, тир, конструктор фраз и ролевые диалоги в одном окне.
            </p>
            <dl className="about-facts">
              <div>
                <dt>Словарь</dt>
                <dd>{WORDS.length} слов · 2 уровня</dd>
              </div>
              <div>
                <dt>Диалоги</dt>
                <dd>{DIALOGUES.length} сценария</dd>
              </div>
              <div>
                <dt>Произношение</dt>
                <dd>британский вариант</dd>
              </div>
              <div>
                <dt>Прогресс</dt>
                <dd>хранится локально</dd>
              </div>
            </dl>
            <p className="about-tribute">
              Совет: начните с карточек, затем проверьте память в тире и
              закрепите результат в диалогах.
            </p>
          </div>
        </RetroModal>
      ) : null}

      <noscript>
        Для запуска Bridge to English 98 включите JavaScript.
      </noscript>
    </div>
  );
}
