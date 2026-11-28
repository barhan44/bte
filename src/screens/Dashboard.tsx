import { WORDS, LEVELS, wordsForLevel } from "../data";
import {
  masteredCount,
  type ProgressMap,
} from "../services/storageService";
import { playClick } from "../services/soundService";
import type { LaunchMode, StatusNotice } from "../types/ui";
import { BrandMark, PixelIcon, type IconName } from "../components/PixelIcons";
import { ProgressBar } from "../components/ProgressBar";

interface DashboardProps {
  selectedLevel: number;
  progress: ProgressMap;
  notice: StatusNotice | null;
  onSelectLevel: (level: number) => void;
  onLaunch: (mode: LaunchMode) => void;
  onExport: () => void;
  onRequestImport: () => void;
}

interface ModeInfo {
  id: LaunchMode;
  title: string;
  kicker: string;
  description: string;
  icon: IconName;
  meta: string;
}

const MODES: ModeInfo[] = [
  {
    id: "flashcards",
    title: "Карточки",
    kicker: "Подготовка",
    description:
      "Познакомьтесь со словами уровня, прослушайте британское произношение и разберите примеры.",
    icon: "flashcards",
    meta: "20 слов",
  },
  {
    id: "gallery",
    title: "Тир",
    kicker: "Аркада",
    description:
      "Стреляйте по английскому переводу русского слова. Три жизни и десять мишеней.",
    icon: "gallery",
    meta: "3 жизни",
  },
  {
    id: "builder",
    title: "Конструктор фраз",
    kicker: "Практика",
    description:
      "Переведите знакомое предложение и расставьте английские слова в правильном порядке.",
    icon: "builder",
    meta: "Сборка",
  },
  {
    id: "dialogues",
    title: "Ролевые диалоги",
    kicker: "Разговор",
    description:
      "Закажите кофе в лондонском кафе или пройдите паспортный контроль в аэропорту.",
    icon: "dialogue",
    meta: "2 сценария",
  },
];

export function Dashboard({
  selectedLevel,
  progress,
  notice,
  onSelectLevel,
  onLaunch,
  onExport,
  onRequestImport,
}: DashboardProps) {
  const allMastered = masteredCount(WORDS, progress);
  const overallPercent = (allMastered / WORDS.length) * 100;
  const answerStats = WORDS.reduce(
    (totals, word) => {
      const entry = progress[word.id];
      totals.correct += entry?.correctCount ?? 0;
      totals.wrong += entry?.wrongCount ?? 0;
      return totals;
    },
    { correct: 0, wrong: 0 },
  );
  const activeLevel = LEVELS.find((level) => level.id === selectedLevel);
  const activeWords = wordsForLevel(selectedLevel);
  const activeMastered = masteredCount(activeWords, progress);

  return (
    <div className="screen dashboard-screen">
      <section className="dashboard-hero">
        <span className="hero-logo">
          <BrandMark size={86} />
        </span>
        <div className="hero-copy">
          <span className="hero-kicker">
            Интерактивный курс · выпуск 1998
          </span>
          <h1 className="pixel-title">
            Bridge <span>to</span> English
          </h1>
          <p className="hero-subtitle">
            Английский шаг за шагом: слова, слух, фразы и живая речь.
            Наденьте наушники и приготовьтесь к путешествию через Ла-Манш.
          </p>
          <div className="hero-tags" aria-label="Возможности игры">
            <span className="hero-tag">40 слов</span>
            <span className="hero-tag">2 уровня</span>
            <span className="hero-tag">Британский акцент</span>
          </div>
        </div>
        <div className="hero-progress" aria-label="Общий прогресс курса">
          <span className="hero-progress-kicker">Общий прогресс</span>
          <span className="hero-progress-value">{Math.round(overallPercent)}%</span>
          <ProgressBar
            value={overallPercent}
            label="Общий прогресс курса"
            segmented
          />
          <span className="hero-progress-caption">
            Освоено {allMastered} из {WORDS.length} слов
          </span>
        </div>
      </section>

      <div className="dashboard-grid">
        <div className="dashboard-main">
          <fieldset className="win-group level-selector">
            <legend>Выберите уровень</legend>
            <p className="group-intro">
              Слова курса собраны в два набора по двадцать карточек. Уровень
              влияет на карточки, тир и конструктор фраз.
            </p>
            <div className="level-grid">
              {LEVELS.map((level) => {
                const levelWords = wordsForLevel(level.id);
                const mastered = masteredCount(levelWords, progress);
                const percent = (mastered / levelWords.length) * 100;
                const active = selectedLevel === level.id;
                return (
                  <button
                    type="button"
                    key={level.id}
                    className={`level-card ${active ? "active" : ""}`}
                    aria-pressed={active}
                    onClick={() => {
                      playClick();
                      onSelectLevel(level.id);
                    }}
                  >
                    <span className="level-icon" aria-hidden="true">
                      <PixelIcon
                        name={level.id === 1 ? "book" : "plane"}
                        size={32}
                      />
                    </span>
                    <span className="level-copy">
                      <span className="level-kicker">
                        Уровень {level.id}
                        {active ? " · выбран" : ""}
                      </span>
                      <span className="level-name">{level.title}</span>
                      <span className="level-description">{level.subtitle}</span>
                      <span className="level-count">
                        Освоено {mastered} из {levelWords.length}
                      </span>
                      <span className="level-progress">
                        <ProgressBar
                          value={percent}
                          label={`Прогресс уровня ${level.id}`}
                        />
                      </span>
                    </span>
                    <span className="level-check" aria-hidden="true">
                      {active ? <PixelIcon name="check" size={20} /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="win-group modes-panel">
            <legend>Режимы тренировки</legend>
            <div className="mode-grid">
              {MODES.map((mode) => (
                <button
                  type="button"
                  key={mode.id}
                  className={`mode-card mode-${mode.id}`}
                  onClick={() => onLaunch(mode.id)}
                >
                  <span className="mode-card-top">
                    <span className="mode-icon">
                      <PixelIcon name={mode.icon} size={32} />
                    </span>
                    <span className="mode-kicker">{mode.kicker}</span>
                    <span className="mode-meta">{mode.meta}</span>
                  </span>
                  <span className="mode-title">{mode.title}</span>
                  <span className="mode-description">{mode.description}</span>
                  <span className="mode-launch">
                    Открыть
                    <PixelIcon name="arrow-right" size={12} />
                  </span>
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <aside className="dashboard-aside">
          <fieldset className="win-group stat-panel">
            <legend>Ваш прогресс</legend>
            <div className="big-stat">
              <span className="big-stat-icon">
                <PixelIcon name="trophy" size={40} />
              </span>
              <span className="big-stat-copy">
                <span className="big-stat-value">{allMastered}</span>
                <span className="big-stat-label">слов освоено</span>
              </span>
            </div>
            <ProgressBar
              value={overallPercent}
              label="Освоенные слова"
            />
            <p className="stat-note">
              Слово считается освоенным, когда его показатель мастерства
              достигает 80%.
            </p>
            <dl className="stat-list">
              <div>
                <dt>Верных выстрелов</dt>
                <dd>{answerStats.correct}</dd>
              </div>
              <div>
                <dt>Промахов</dt>
                <dd>{answerStats.wrong}</dd>
              </div>
              <div>
                <dt>Активный уровень</dt>
                <dd>
                  {activeLevel?.id} · {activeMastered}/20
                </dd>
              </div>
            </dl>
          </fieldset>

          <fieldset className="win-group backup-panel">
            <legend>Резервная копия</legend>
            <p className="backup-copy">
              Сохраните прогресс в JSON-файл или восстановите его на другом
              компьютере.
            </p>
            <div className="backup-actions">
              <button
                type="button"
                className="app-button"
                onClick={onExport}
              >
                <PixelIcon name="download" size={16} />
                Экспорт…
              </button>
              <button
                type="button"
                className="app-button"
                onClick={onRequestImport}
              >
                <PixelIcon name="upload" size={16} />
                Импорт…
              </button>
            </div>
            {notice ? (
              <div
                className={`status-notice status-${notice.kind}`}
                role="status"
              >
                <PixelIcon
                  name={notice.kind === "error" ? "cross" : "info"}
                  size={16}
                />
                <span>{notice.text}</span>
              </div>
            ) : (
              <p className="backup-filetype">
                Формат файла: <code>bridge-to-english-save.json</code>
              </p>
            )}
          </fieldset>

          <div className="tip-panel">
            <PixelIcon name="speaker" size={24} />
            <div>
              <span className="tip-title">Совет дня</span>
              <p>
                Нажимайте на динамик рядом с английским текстом — игра
                постарается выбрать британский голос.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
