import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { Languages } from "lucide-react";
import {
  COURSES,
  DIALOGUES,
  EXPRESSIONS,
  WORDS,
} from "./data";
import { GRAMMAR_TOPICS } from "./data/grammar";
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
  isMuted,
  playClick,
  setMuted as setAudioMuted,
  stopSpeaking,
} from "./services/soundService";
import type { CourseId } from "./types/domain";
import type { LaunchMode, ScreenId, StatusNotice } from "./types/ui";
import { AppHeader } from "./components/AppHeader";
import { Modal } from "./components/Modal";
import { Toast } from "./components/Toast";
import { Dashboard } from "./screens/Dashboard";
import { Flashcards } from "./screens/Flashcards";
import { ShootingGallery } from "./screens/ShootingGallery";
import { SentenceBuilder } from "./screens/SentenceBuilder";
import { Dialogues } from "./screens/Dialogues";
import { GrammarGuide } from "./screens/GrammarGuide";

const ABOUT_FACTS: Array<{ label: string; value: string }> = [
  {
    label: "Базовые слова",
    value: `${WORDS.length.toLocaleString("ru-RU")} слов`,
  },
  {
    label: "Выражения",
    value: `${EXPRESSIONS.length.toLocaleString("ru-RU")} выражений`,
  },
  { label: "Уровни", value: "200 · 20 этапов" },
  {
    label: "Грамматика",
    value: `${GRAMMAR_TOPICS.length} тем`,
  },
  { label: "Самопроверка", value: "5 вопросов в теме" },
  { label: "Диалоги", value: `${DIALOGUES.length} сценария` },
  { label: "Поиск", value: "на русском и английском" },
  { label: "Произношение", value: "британский английский" },
  { label: "Прогресс", value: "локально в браузере" },
];

export default function App() {
  const [screen, setScreen] = useState<ScreenId>("dashboard");
  const [activeCourse, setActiveCourse] = useState<CourseId>("words");
  const [selectedLevels, setSelectedLevels] = useState<
    Record<CourseId, number>
  >({ words: 1, expressions: 1 });
  const [wordProgress, setWordProgress] = useState<ProgressMap>(() =>
    loadProgress("words"),
  );
  const [expressionProgress, setExpressionProgress] = useState<ProgressMap>(
    () => loadProgress("expressions"),
  );
  const [notice, setNotice] = useState<StatusNotice | null>(null);
  const [showAbout, setShowAbout] = useState(false);
  const [muted, setMutedState] = useState<boolean>(() => isMuted());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const wordProgressMountedRef = useRef(false);
  const expressionProgressMountedRef = useRef(false);

  useEffect(() => {
    if (!wordProgressMountedRef.current) {
      wordProgressMountedRef.current = true;
      return;
    }
    saveProgress("words", wordProgress);
  }, [wordProgress]);

  useEffect(() => {
    if (!expressionProgressMountedRef.current) {
      expressionProgressMountedRef.current = true;
      return;
    }
    saveProgress("expressions", expressionProgress);
  }, [expressionProgress]);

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
    (mode: LaunchMode, level: number) => {
      setSelectedLevels((current) => ({
        ...current,
        [activeCourse]: level,
      }));
      navigate(mode);
    },
    [activeCourse, navigate],
  );

  const handleSelectLevel = useCallback(
    (level: number) => {
      setSelectedLevels((current) => ({
        ...current,
        [activeCourse]: level,
      }));
    },
    [activeCourse],
  );

  const handleCourseChange = useCallback((course: CourseId) => {
    stopSpeaking();
    setActiveCourse(course);
  }, []);

  const handleGoHome = useCallback(() => {
    navigate("dashboard");
  }, [navigate]);

  const handleAnswer = useCallback(
    (wordId: number, correct: boolean) => {
      if (activeCourse === "words") {
        setWordProgress((current) =>
          recordAnswer(current, wordId, correct),
        );
      } else {
        setExpressionProgress((current) =>
          recordAnswer(current, wordId, correct),
        );
      }
    },
    [activeCourse],
  );

  const handleToggleMute = () => {
    const next = !muted;
    setMutedState(next);
    setAudioMuted(next);
    if (!next) playClick();
  };

  const handleExport = () => {
    playClick();
    downloadProgress({
      words: wordProgress,
      expressions: expressionProgress,
    });
    setNotice({
      kind: "success",
      text: "Файл сохранения скачан: прогресс обоих курсов сохранён в одной резервной копии.",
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
      setWordProgress(imported.words);
      setExpressionProgress(imported.expressions);
      const masteredWords = masteredCount(WORDS, imported.words);
      const masteredExpressions = masteredCount(
        EXPRESSIONS,
        imported.expressions,
      );
      setNotice({
        kind: "success",
        text: `Сохранение загружено: ${masteredWords} слов и ${masteredExpressions} выражений освоено.`,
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

  const course = COURSES[activeCourse];
  const selectedLevel = selectedLevels[activeCourse];
  const progress =
    activeCourse === "words" ? wordProgress : expressionProgress;
  const levelItems = course.itemsForLevel(selectedLevel);
  const levelTitle = course.levelInfo(selectedLevel).title;
  const allMastered = masteredCount(course.items, progress);

  return (
    <div className="min-h-screen bg-slate-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-indigo-700 focus:shadow-lg"
      >
        Перейти к содержимому
      </a>

      <AppHeader
        screen={screen}
        allMastered={allMastered}
        totalItems={course.items.length}
        muted={muted}
        onNavigate={navigate}
        onToggleMute={handleToggleMute}
        onExport={handleExport}
        onRequestImport={requestImport}
        onShowAbout={() => {
          playClick();
          setShowAbout(true);
        }}
      />

      <main id="main-content" className="pb-16">
        {screen === "dashboard" ? (
          <Dashboard
            key={`dashboard-${activeCourse}`}
            activeCourse={activeCourse}
            selectedLevel={selectedLevel}
            progress={progress}
            onCourseChange={handleCourseChange}
            onSelectLevel={handleSelectLevel}
            onLaunch={handleLaunch}
          />
        ) : null}

        {screen === "flashcards" ? (
          <Flashcards
            key={`flashcards-${activeCourse}-${selectedLevel}`}
            level={selectedLevel}
            levelTitle={levelTitle}
            words={levelItems}
            progress={progress}
            onStartGallery={() => navigate("gallery")}
            onGoHome={handleGoHome}
          />
        ) : null}

        {screen === "gallery" ? (
          <ShootingGallery
            key={`gallery-${activeCourse}-${selectedLevel}`}
            courseId={activeCourse}
            level={selectedLevel}
            levelTitle={levelTitle}
            words={levelItems}
            progress={progress}
            onAnswer={handleAnswer}
            onGoHome={handleGoHome}
          />
        ) : null}

        {screen === "builder" ? (
          <SentenceBuilder
            key={`builder-${activeCourse}-${selectedLevel}`}
            level={selectedLevel}
            levelTitle={levelTitle}
            words={levelItems}
            allWords={course.items}
            onGoHome={handleGoHome}
          />
        ) : null}

        {screen === "dialogues" ? <Dialogues onGoHome={handleGoHome} /> : null}

        {screen === "grammar" ? (
          <GrammarGuide onGoHome={handleGoHome} />
        ) : null}
      </main>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={handleImport}
        tabIndex={-1}
        aria-hidden="true"
      />

      {showAbout ? (
        <Modal
          title="О программе"
          onClose={() => setShowAbout(false)}
          footer={
            <button
              type="button"
              onClick={() => {
                playClick();
                setShowAbout(false);
              }}
              className="inline-flex items-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 active:scale-95"
            >
              Понятно
            </button>
          }
        >
          <div className="flex items-start gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-indigo-600 text-white shadow-sm">
              <Languages className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                Bridge to English
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-500">
                Два курса по 2 000 единиц: базовые слова и живые идиомы,
                фразовые глаголы, устойчивые сочетания и сленг. Карточки, тир
                на скорость, конструктор фраз, ролевые диалоги и грамматика
                в одном интерфейсе.
              </p>
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-2">
            {ABOUT_FACTS.map((fact) => (
              <div
                key={fact.label}
                className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5"
              >
                <dt className="text-[11px] font-medium text-slate-500">
                  {fact.label}
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-slate-800">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>

          <p className="mt-5 rounded-xl bg-indigo-50/60 p-4 text-sm leading-relaxed text-slate-600">
            Совет: сначала выберите курс на главном экране, затем этап и
            уровень. Начните с карточек, проверьте память в тире и закрепите
            результат в диалогах. Поиск находит слово или выражение сразу на
            русском или английском.
          </p>
        </Modal>
      ) : null}

      {notice ? (
        <Toast notice={notice} onDismiss={() => setNotice(null)} />
      ) : null}

      <noscript>
        Для запуска Bridge to English включите JavaScript.
      </noscript>
    </div>
  );
}
