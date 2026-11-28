import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import type { WordItem } from "../types/domain";
import { levelInfo } from "../data";
import {
  selectWordsForStudy,
  type ProgressMap,
} from "../services/storageService";
import {
  playHit,
  playMiss,
  playShoot,
  playWin,
} from "../services/soundService";
import {
  GALLERY_HEIGHT,
  GALLERY_WIDTH,
  LANE_HEIGHT,
  LANE_TOP,
  TARGET_COUNT,
  TARGET_HEIGHT,
  TARGET_PALETTES,
  TARGET_WIDTH,
  createTargetSvg,
  galleryBackgroundSvg,
  svgToDataUri,
} from "../services/galleryArt";
import { PixelIcon } from "../components/PixelIcons";
import { ProgressBar } from "../components/ProgressBar";
import { RetroModal } from "../components/RetroModal";
import { ScreenHeading } from "../components/ScreenHeading";

interface ShootingGalleryProps {
  level: number;
  words: WordItem[];
  allWords: WordItem[];
  progress: ProgressMap;
  onAnswer: (wordId: number, correct: boolean) => void;
  onGoHome: () => void;
}

interface GalleryTarget {
  text: string;
  correct: boolean;
}

interface GalleryQuestion {
  word: WordItem;
  targets: GalleryTarget[];
}

interface RoundStats {
  lives: number;
  score: number;
  hits: number;
  misses: number;
  shots: number;
}

interface RoundResult {
  stats: RoundStats;
  encountered: WordItem[];
  totalQuestions: number;
}

interface Feedback {
  kind: "hit" | "miss";
  title: string;
  detail: string;
}

interface TargetPosition {
  x: number;
  direction: 1 | -1;
  speed: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

type GamePhase = "playing" | "resolving" | "finished";

const INITIAL_STATS: RoundStats = {
  lives: 3,
  score: 0,
  hits: 0,
  misses: 0,
  shots: 0,
};

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[randomIndex]] = [copy[randomIndex]!, copy[index]!];
  }
  return copy;
}

function buildQuestions(
  levelWords: WordItem[],
  allWords: WordItem[],
  progress: ProgressMap,
): GalleryQuestion[] {
  const chosen = selectWordsForStudy(
    levelWords,
    progress,
    Math.min(10, levelWords.length),
  );
  return chosen.map((word) => {
    const distractors = shuffle(
      allWords.filter(
        (candidate) =>
          candidate.id !== word.id &&
          candidate.en.toLowerCase() !== word.en.toLowerCase(),
      ),
    ).slice(0, 4);
    const options = shuffle([
      { text: word.en, correct: true },
      ...distractors.map((candidate) => ({
        text: candidate.en,
        correct: false,
      })),
    ]);
    return { word, targets: options };
  });
}

function makeTargetPositions(): TargetPosition[] {
  const maxX = GALLERY_WIDTH - TARGET_WIDTH - 16;
  const spacing = maxX / TARGET_COUNT;
  return Array.from({ length: TARGET_COUNT }, (_, index) => {
    const defaultX = 16 + spacing * index;
    return {
      x: Math.min(
        maxX,
        Math.max(
          16,
          defaultX + (Math.random() - 0.5) * spacing * 0.7,
        ),
      ),
      direction: Math.random() > 0.5 ? 1 : -1,
      speed: 38 + Math.random() * 44,
    };
  });
}

export function ShootingGallery({
  level,
  words,
  allWords,
  progress,
  onAnswer,
  onGoHome,
}: ShootingGalleryProps) {
  const [roundNumber, setRoundNumber] = useState(1);
  const info = levelInfo(level);

  return (
    <div className="screen gallery-screen">
      <ScreenHeading
        kicker="Аркада · тренировка"
        title="Тир"
        description={`Уровень ${level}: «${info.title}». Найдите английский перевод русского слова на движущихся мишенях.`}
        icon="gallery"
        onHome={onGoHome}
      >
        <span className="heading-badge">
          <PixelIcon name="heart" size={12} />
          3 жизни · 10 слов
        </span>
      </ScreenHeading>
      <GalleryRound
        key={roundNumber}
        levelWords={words}
        allWords={allWords}
        progress={progress}
        onAnswer={onAnswer}
        onGoHome={onGoHome}
        onRestart={() => setRoundNumber((current) => current + 1)}
      />
    </div>
  );
}

interface GalleryRoundProps {
  levelWords: WordItem[];
  allWords: WordItem[];
  progress: ProgressMap;
  onAnswer: (wordId: number, correct: boolean) => void;
  onGoHome: () => void;
  onRestart: () => void;
}

function GalleryRound({
  levelWords,
  allWords,
  progress,
  onAnswer,
  onGoHome,
  onRestart,
}: GalleryRoundProps) {
  const [questions] = useState<GalleryQuestion[]>(() =>
    buildQuestions(levelWords, allWords, progress),
  );
  const [questionIndex, setQuestionIndex] = useState(0);
  const [stats, setStats] = useState<RoundStats>(INITIAL_STATS);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [result, setResult] = useState<RoundResult | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const questionsRef = useRef(questions);
  const questionIndexRef = useRef(0);
  const phaseRef = useRef<GamePhase>("playing");
  const statsRef = useRef<RoundStats>(INITIAL_STATS);
  const positionsRef = useRef<TargetPosition[]>(makeTargetPositions());
  const targetImagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const backgroundImageRef = useRef<HTMLImageElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const explodedLaneRef = useRef<number | null>(null);
  const wrongLaneRef = useRef<{ lane: number; until: number } | null>(null);
  const revealCorrectRef = useRef(false);
  const advanceTimerRef = useRef<number | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastFrameRef = useRef(0);

  const currentQuestion = questions[questionIndex] ?? questions[0];

  useEffect(() => {
    const imageCache = targetImagesRef.current;
    questionsRef.current.forEach((question, index) => {
      question.targets.forEach((target, lane) => {
        const svg = createTargetSvg(
          target.text,
          lane + 1,
          TARGET_PALETTES[lane] ?? TARGET_PALETTES[0]!,
        );
        const image = new Image();
        image.src = svgToDataUri(svg);
        imageCache.set(`${index}-${lane}`, image);
      });
    });

    const background = new Image();
    background.src = svgToDataUri(galleryBackgroundSvg());
    backgroundImageRef.current = background;

    return () => {
      imageCache.clear();
      backgroundImageRef.current = null;
    };
  }, []);

  const resetPositions = useCallback(() => {
    positionsRef.current = makeTargetPositions();
    explodedLaneRef.current = null;
    revealCorrectRef.current = false;
    wrongLaneRef.current = null;
    particlesRef.current = [];
  }, []);

  const finishRound = useCallback(
    (encounteredCount: number) => {
      if (phaseRef.current === "finished") return;
      phaseRef.current = "finished";
      const finalStats = statsRef.current;
      setResult({
        stats: finalStats,
        encountered: questionsRef.current
          .slice(0, encounteredCount)
          .map((question) => question.word),
        totalQuestions: questionsRef.current.length,
      });
      if (finalStats.lives > 0) playWin();
    },
    [],
  );

  const advanceRound = useCallback(
    (answeredQuestionIndex: number) => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
      advanceTimerRef.current = window.setTimeout(() => {
        advanceTimerRef.current = null;
        const finalStats = statsRef.current;
        const wasLast =
          answeredQuestionIndex >= questionsRef.current.length - 1;
        if (finalStats.lives <= 0 || wasLast) {
          finishRound(answeredQuestionIndex + 1);
          return;
        }

        questionIndexRef.current = answeredQuestionIndex + 1;
        setQuestionIndex(answeredQuestionIndex + 1);
        setFeedback(null);
        resetPositions();
        phaseRef.current = "playing";
      }, 1150);
    },
    [finishRound, resetPositions],
  );

  const spawnExplosion = useCallback((centerX: number, centerY: number) => {
    const palette = ["#ffff7f", "#ffd75a", "#ff8a6a", "#f7efc7", "#ff6a3a"];
    const particles: Particle[] = [];
    for (let index = 0; index < 30; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 260;
      const life = 0.45 + Math.random() * 0.6;
      particles.push({
        x: centerX + (Math.random() - 0.5) * 24,
        y: centerY + (Math.random() - 0.5) * 16,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 50,
        life,
        maxLife: life,
        size: Math.random() > 0.55 ? 4 : 2,
        color: palette[Math.floor(Math.random() * palette.length)] ?? "#ffff7f",
      });
    }
    particlesRef.current = particles;
  }, []);

  const handleShot = useCallback(
    (lane: number | null) => {
      if (phaseRef.current !== "playing") return;
      const question = questionsRef.current[questionIndexRef.current];
      if (!question) return;

      const safeLane =
        lane !== null && lane >= 0 && lane < TARGET_COUNT ? lane : null;
      const target = safeLane === null ? null : question.targets[safeLane];
      const isCorrect = target?.correct === true;
      const lanePosition =
        safeLane === null ? null : positionsRef.current[safeLane];
      const correctTarget = question.targets.find((entry) => entry.correct);

      phaseRef.current = "resolving";
      playShoot();

      const nextStats: RoundStats = {
        ...statsRef.current,
        shots: statsRef.current.shots + 1,
        hits: statsRef.current.hits + (isCorrect ? 1 : 0),
        misses: statsRef.current.misses + (isCorrect ? 0 : 1),
        score: statsRef.current.score + (isCorrect ? 100 : 0),
        lives: Math.max(0, statsRef.current.lives - (isCorrect ? 0 : 1)),
      };
      statsRef.current = nextStats;
      setStats(nextStats);

      onAnswer(question.word.id, isCorrect);

      if (isCorrect && safeLane !== null && lanePosition) {
        playHit();
        explodedLaneRef.current = safeLane;
        const targetY =
          LANE_TOP + safeLane * LANE_HEIGHT + TARGET_HEIGHT / 2;
        spawnExplosion(
          lanePosition.x + TARGET_WIDTH / 2,
          targetY,
        );
        setFeedback({
          kind: "hit",
          title: "Попадание!",
          detail: `+100 очков · ${question.word.en} — ${question.word.ru}`,
        });
      } else {
        playMiss();
        if (safeLane !== null) {
          wrongLaneRef.current = {
            lane: safeLane,
            until: performance.now() + 850,
          };
        }
        revealCorrectRef.current = true;
        setFeedback({
          kind: "miss",
          title: safeLane === null ? "Мимо!" : "Неверный перевод",
          detail: `Правильно: ${correctTarget?.text ?? "—"} · −1 жизнь`,
        });
      }

      advanceRound(questionIndexRef.current);
    },
    [advanceRound, onAnswer, spawnExplosion],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.imageSmoothingEnabled = false;

    const draw = (now: number) => {
      const deltaSeconds = Math.min(
        0.05,
        Math.max(0.001, (now - (lastFrameRef.current || now)) / 1000),
      );
      lastFrameRef.current = now;

      context.imageSmoothingEnabled = false;
      context.clearRect(0, 0, GALLERY_WIDTH, GALLERY_HEIGHT);

      const background = backgroundImageRef.current;
      if (background?.complete && background.naturalWidth > 0) {
        context.drawImage(
          background,
          0,
          0,
          GALLERY_WIDTH,
          GALLERY_HEIGHT,
        );
      } else {
        context.fillStyle = "#0f3540";
        context.fillRect(0, 0, GALLERY_WIDTH, GALLERY_HEIGHT);
        context.fillStyle = "#123f4b";
        for (let y = 0; y < GALLERY_HEIGHT; y += 32) {
          context.fillRect(0, y, GALLERY_WIDTH, 16);
        }
      }

      const question = questionsRef.current[questionIndexRef.current];
      if (question) {
        const positions = positionsRef.current;
        positions.forEach((position) => {
          position.x += position.direction * position.speed * deltaSeconds;
          const minX = 14;
          const maxX = GALLERY_WIDTH - TARGET_WIDTH - 14;
          if (position.x <= minX) {
            position.x = minX;
            position.direction = 1;
          } else if (position.x >= maxX) {
            position.x = maxX;
            position.direction = -1;
          }
        });

        question.targets.forEach((target, lane) => {
          if (explodedLaneRef.current === lane) return;
          const position = positions[lane];
          if (!position) return;
          const bob = Math.round(Math.sin(now / 540 + lane * 1.7) * 2);
          const y = LANE_TOP + lane * LANE_HEIGHT + bob;
          const x = Math.round(position.x);

          context.globalAlpha = 0.24;
          context.fillStyle = "#02090b";
          context.fillRect(x + 7, y + 9, TARGET_WIDTH, TARGET_HEIGHT);
          context.globalAlpha = 1;

          const image = targetImagesRef.current.get(
            `${questionIndexRef.current}-${lane}`,
          );
          if (image?.complete && image.naturalWidth > 0) {
            context.drawImage(image, x, y, TARGET_WIDTH, TARGET_HEIGHT);
          } else {
            context.fillStyle = "#07161a";
            context.fillRect(x, y, TARGET_WIDTH, TARGET_HEIGHT);
            context.fillStyle =
              TARGET_PALETTES[lane]?.accent ?? "#b23a3a";
            context.fillRect(
              x + 3,
              y + 3,
              TARGET_WIDTH - 6,
              TARGET_HEIGHT - 6,
            );
            context.fillStyle = "#fff3d2";
            context.fillRect(
              x + 22,
              y + 26,
              TARGET_WIDTH - 44,
              26,
            );
            context.fillStyle = "#17130a";
            context.font = "bold 15px monospace";
            context.textAlign = "center";
            context.fillText(
              target.text.toUpperCase(),
              x + TARGET_WIDTH / 2,
              y + 44,
            );
          }

          if (revealCorrectRef.current && target.correct) {
            context.strokeStyle = "#7cff8a";
            context.lineWidth = 4;
            context.strokeRect(
              x - 4,
              y - 4,
              TARGET_WIDTH + 8,
              TARGET_HEIGHT + 8,
            );
          }

          const wrongFlash = wrongLaneRef.current;
          if (
            wrongFlash &&
            wrongFlash.lane === lane &&
            now < wrongFlash.until
          ) {
            context.fillStyle = "rgba(230, 20, 20, 0.34)";
            context.fillRect(x, y, TARGET_WIDTH, TARGET_HEIGHT);
            context.fillStyle = "#ff4040";
            context.fillRect(x + TARGET_WIDTH / 2 - 3, y + 6, 6, 26);
          }
        });
      }

      const particles = particlesRef.current;
      if (particles.length > 0) {
        particlesRef.current = particles.filter((particle) => {
          particle.life -= deltaSeconds;
          if (particle.life <= 0) return false;
          particle.vy += 280 * deltaSeconds;
          particle.x += particle.vx * deltaSeconds;
          particle.y += particle.vy * deltaSeconds;
          context.globalAlpha = Math.max(0, particle.life / particle.maxLife);
          context.fillStyle = particle.color;
          context.fillRect(
            Math.round(particle.x),
            Math.round(particle.y),
            particle.size,
            particle.size,
          );
          return true;
        });
        context.globalAlpha = 1;
      }

      // A thin CRT-like vignette keeps the targets visually focused.
      context.fillStyle = "rgba(0, 0, 0, 0.16)";
      context.fillRect(0, 0, GALLERY_WIDTH, 3);
      context.fillRect(0, GALLERY_HEIGHT - 3, GALLERY_WIDTH, 3);
      context.fillRect(0, 0, 3, GALLERY_HEIGHT);
      context.fillRect(GALLERY_WIDTH - 3, 0, 3, GALLERY_HEIGHT);

      animationFrameRef.current = requestAnimationFrame(draw);
    };

    animationFrameRef.current = requestAnimationFrame(draw);
    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const numeric = Number(event.key);
      if (!Number.isInteger(numeric) || numeric < 1 || numeric > TARGET_COUNT) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (target?.matches("input, textarea, select, [contenteditable='true']")) {
        return;
      }
      event.preventDefault();
      handleShot(numeric - 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleShot]);

  useEffect(
    () => () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    },
    [],
  );

  const handleCanvasClick = (event: MouseEvent<HTMLCanvasElement>) => {
    if (phaseRef.current !== "playing") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const bounds = canvas.getBoundingClientRect();
    const scaleX = GALLERY_WIDTH / bounds.width;
    const scaleY = GALLERY_HEIGHT / bounds.height;
    const x = (event.clientX - bounds.left) * scaleX;
    const y = (event.clientY - bounds.top) * scaleY;

    if (y < LANE_TOP || y > LANE_TOP + TARGET_COUNT * LANE_HEIGHT) {
      handleShot(null);
      return;
    }

    const lane = Math.min(
      TARGET_COUNT - 1,
      Math.max(0, Math.floor((y - LANE_TOP) / LANE_HEIGHT)),
    );
    const position = positionsRef.current[lane];
    if (!position) {
      handleShot(null);
      return;
    }
    const inTargetX =
      x >= position.x - 20 && x <= position.x + TARGET_WIDTH + 20;
    const laneTop = LANE_TOP + lane * LANE_HEIGHT;
    const inTargetY = y >= laneTop - 10 && y <= laneTop + TARGET_HEIGHT + 12;
    handleShot(inTargetX && inTargetY ? lane : null);
  };

  if (!currentQuestion) {
    return (
      <div className="empty-panel">
        <PixelIcon name="info" size={32} />
        <p>В выбранном уровне нет слов для игры.</p>
        <button type="button" className="app-button" onClick={onGoHome}>
          В главное меню
        </button>
      </div>
    );
  }

  const accuracy =
    stats.shots > 0 ? Math.round((stats.hits / stats.shots) * 100) : 0;
  const resultAccuracy = result
    ? result.stats.shots > 0
      ? Math.round((result.stats.hits / result.stats.shots) * 100)
      : 0
    : 0;

  return (
    <div className="gallery-shell">
      <div className="gallery-hud">
        <div className="gallery-question">
          <span className="hud-caption">Найдите перевод</span>
          <strong className="gallery-question-word">
            {currentQuestion.word.ru}
          </strong>
          <span className="gallery-question-hint">
            Найдите карточку с английским словом и выстрелите по ней
          </span>
        </div>
        <div className="gallery-stats">
          <div className="hud-box">
            <span className="hud-label">Очки</span>
            <span className="hud-value">{String(stats.score).padStart(4, "0")}</span>
          </div>
          <div className="hud-box lives-box">
            <span className="hud-label">Жизни</span>
            <span className="hud-hearts" aria-label={`Жизней: ${stats.lives}`}>
              {Array.from({ length: 3 }, (_, index) => (
                <PixelIcon
                  key={index}
                  name={index < stats.lives ? "heart" : "heart-empty"}
                  size={18}
                />
              ))}
            </span>
          </div>
          <div className="hud-box">
            <span className="hud-label">Мишень</span>
            <span className="hud-value">
              {Math.min(questionIndex + 1, questions.length)}
              <small>/{questions.length}</small>
            </span>
          </div>
          <div className="hud-box accuracy-box">
            <span className="hud-label">Точность</span>
            <span className="hud-value">{accuracy}%</span>
          </div>
        </div>
      </div>

      <div className="gallery-canvas-wrap">
        <canvas
          ref={canvasRef}
          className="gallery-canvas"
          width={GALLERY_WIDTH}
          height={GALLERY_HEIGHT}
          onClick={handleCanvasClick}
          aria-label="Тир: пять движущихся мишеней с английскими словами. Кликните по мишени или нажмите клавишу с номером."
        />
        {feedback ? (
          <div
            className={`gallery-feedback feedback-${feedback.kind}`}
            role="status"
            aria-live="polite"
          >
            <span className="feedback-title">{feedback.title}</span>
            <span className="feedback-detail">{feedback.detail}</span>
          </div>
        ) : null}
        <div className="gallery-scanlines" aria-hidden="true" />
      </div>

      <div className="gallery-instructions">
        <span>
          <PixelIcon name="target" size={14} />
          Кликните по мишени с правильным переводом
        </span>
        <span>
          <PixelIcon name="keyboard" size={14} />
          Клавиши 1–5 тоже стреляют
        </span>
        <span>
          <PixelIcon name="heart" size={14} />
          Промах отнимает жизнь
        </span>
      </div>

      {result ? (
        <RoundSummary
          result={result}
          accuracy={resultAccuracy}
          progress={progress}
          onRestart={onRestart}
          onGoHome={onGoHome}
        />
      ) : null}
    </div>
  );
}

interface RoundSummaryProps {
  result: RoundResult;
  accuracy: number;
  progress: ProgressMap;
  onRestart: () => void;
  onGoHome: () => void;
}

function RoundSummary({
  result,
  accuracy,
  progress,
  onRestart,
  onGoHome,
}: RoundSummaryProps) {
  const { stats } = result;
  const success = accuracy >= 60 && stats.lives > 0;
  return (
    <RetroModal
      title="Результаты раунда"
      icon="trophy"
      onClose={onGoHome}
      className="summary-modal"
      actions={
        <>
          <button type="button" className="app-button" onClick={onRestart}>
            <PixelIcon name="refresh" size={14} />
            Ещё раунд
          </button>
          <button
            type="button"
            className="app-button default"
            onClick={onGoHome}
          >
            <PixelIcon name="arrow-left" size={12} />
            В главное меню
          </button>
        </>
      }
    >
      <div className="summary-hero">
        <span className="summary-trophy" aria-hidden="true">
          <PixelIcon name="trophy" size={48} />
        </span>
        <div>
          <h2>{success ? "Отличная стрельба!" : "Раунд завершён"}</h2>
          <p>
            {success
              ? "Вы уверенно находите английские слова. Продолжайте тренировку!"
              : "Загляните в карточки и попробуйте снова — меткость приходит с практикой."}
          </p>
        </div>
      </div>

      <div className="summary-stat-grid">
        <div>
          <span>Очки</span>
          <strong>{stats.score}</strong>
        </div>
        <div>
          <span>Точность</span>
          <strong>{accuracy}%</strong>
        </div>
        <div>
          <span>Попадания</span>
          <strong>{stats.hits}</strong>
        </div>
        <div>
          <span>Промахи</span>
          <strong>{stats.misses}</strong>
        </div>
      </div>

      <div className="summary-word-heading">
        <h3>Обновлённый прогресс</h3>
        <span>
          Пройдено {result.encountered.length} из {result.totalQuestions}
        </span>
      </div>
      <div className="summary-word-list">
        {result.encountered.map((word) => {
          const entry = progress[word.id];
          const mastery = entry?.mastery ?? 0;
          return (
            <div className="summary-word-row" key={word.id}>
              <span className="summary-word-name">
                <strong>{word.en}</strong>
                <span>{word.ru}</span>
              </span>
              <span className="summary-mastery-bar">
                <ProgressBar
                  value={mastery}
                  label={`Мастерство: ${word.en}`}
                  className="slim-progress"
                />
              </span>
              <span className="summary-mastery-value">{mastery}%</span>
              <span className="summary-word-marks" aria-label="Ответы">
                <span className="mark-correct">
                  {entry?.correctCount ?? 0}
                  <PixelIcon name="check" size={10} />
                </span>
                <span className="mark-wrong">
                  {entry?.wrongCount ?? 0}
                  <PixelIcon name="cross" size={10} />
                </span>
              </span>
            </div>
          );
        })}
      </div>
    </RetroModal>
  );
}
