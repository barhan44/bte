import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import {
  ArrowLeft,
  Check,
  Heart,
  Keyboard,
  MousePointer2,
  RotateCcw,
  Target,
  Trophy,
  X,
} from "lucide-react";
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
import { Modal } from "../components/Modal";
import { PageHeader } from "../components/PageHeader";
import { ProgressBar } from "../components/ProgressBar";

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

interface WrongLaneFlash {
  lane: number;
  until: number;
}

interface ArenaSize {
  width: number;
  height: number;
  dpr: number;
}

interface TargetLayout {
  width: number;
  height: number;
  fontSize: number;
}

type GamePhase = "playing" | "resolving" | "finished";

const TARGET_COUNT = 5;
const ROUND_SIZE = 10;
const LANE_PADDING_Y = 14;
const UI_FONT =
  '"Inter Variable", "Inter", -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif';
const PARTICLE_COLORS = [
  "#10b981",
  "#34d399",
  "#6ee7b7",
  "#818cf8",
  "#c7d2fe",
  "#fbbf24",
];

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
    Math.min(ROUND_SIZE, levelWords.length),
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

function makeTargetPositions(width: number): TargetPosition[] {
  const spacing = width / TARGET_COUNT;
  return Array.from({ length: TARGET_COUNT }, (_, index) => ({
    x: spacing * (index + 0.5) + (Math.random() - 0.5) * spacing * 0.3,
    direction: Math.random() > 0.5 ? 1 : -1,
    speed: Math.max(30, width * (0.075 + Math.random() * 0.05)),
  }));
}

function getLaneMetrics(height: number): {
  top: number;
  laneHeight: number;
  pillHeight: number;
} {
  const laneHeight = Math.max(
    48,
    (height - LANE_PADDING_Y * 2) / TARGET_COUNT,
  );
  return {
    top: LANE_PADDING_Y,
    laneHeight,
    pillHeight: Math.min(52, laneHeight - 10),
  };
}

function measureTargetLayouts(
  context: CanvasRenderingContext2D,
  width: number,
  metrics: ReturnType<typeof getLaneMetrics>,
  targets: GalleryTarget[],
): TargetLayout[] {
  const fontSize = Math.min(
    19,
    Math.max(13, Math.round(metrics.pillHeight * 0.35)),
  );
  context.font = `600 ${fontSize}px ${UI_FONT}`;
  return targets.map((target) => {
    const textWidth = context.measureText(target.text).width;
    return {
      width: Math.min(
        width - 32,
        Math.max(140, Math.ceil(textWidth) + 60),
      ),
      height: metrics.pillHeight,
      fontSize,
    };
  });
}

function roundedRectPath(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

function drawArena(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
): ReturnType<typeof getLaneMetrics> {
  const gradient = context.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#eef2ff");
  gradient.addColorStop(0.55, "#f8fafc");
  gradient.addColorStop(1, "#e0e7ff");
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);

  context.fillStyle = "rgba(99, 102, 241, 0.06)";
  context.beginPath();
  context.arc(
    width * 0.1,
    height * 0.08,
    Math.min(180, width * 0.28),
    0,
    Math.PI * 2,
  );
  context.fill();

  context.fillStyle = "rgba(16, 185, 129, 0.05)";
  context.beginPath();
  context.arc(
    width * 0.92,
    height * 0.92,
    Math.min(200, width * 0.3),
    0,
    Math.PI * 2,
  );
  context.fill();

  const metrics = getLaneMetrics(height);
  context.strokeStyle = "rgba(148, 163, 184, 0.22)";
  context.lineWidth = 1;
  context.setLineDash([4, 7]);
  for (let lane = 1; lane < TARGET_COUNT; lane += 1) {
    const y = metrics.top + metrics.laneHeight * lane;
    context.beginPath();
    context.moveTo(18, y);
    context.lineTo(width - 18, y);
    context.stroke();
  }
  context.setLineDash([]);

  return metrics;
}

function drawTarget(
  context: CanvasRenderingContext2D,
  target: GalleryTarget,
  layout: TargetLayout,
  x: number,
  y: number,
  lane: number,
  now: number,
  revealCorrect: boolean,
  wrongFlash: WrongLaneFlash | null,
): void {
  const radius = layout.height / 2;

  context.save();
  context.shadowColor = "rgba(15, 23, 42, 0.10)";
  context.shadowBlur = 14;
  context.shadowOffsetY = 5;
  context.fillStyle = "#ffffff";
  roundedRectPath(context, x, y, layout.width, layout.height, radius);
  context.fill();
  context.restore();

  context.lineWidth = 1;
  context.strokeStyle = "#e2e8f0";
  roundedRectPath(context, x, y, layout.width, layout.height, radius);
  context.stroke();

  const centerY = y + layout.height / 2;
  const badgeX = x + 24;

  context.beginPath();
  context.arc(badgeX, centerY, 11, 0, Math.PI * 2);
  context.fillStyle = "#eef2ff";
  context.fill();

  context.fillStyle = "#4f46e5";
  context.font = `600 11px ${UI_FONT}`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(String(lane + 1), badgeX, centerY + 0.5);

  context.fillStyle = "#0f172a";
  context.font = `600 ${layout.fontSize}px ${UI_FONT}`;
  context.textAlign = "left";
  context.fillText(target.text, x + 44, centerY + 0.5);

  if (revealCorrect && target.correct) {
    context.save();
    context.strokeStyle = "#10b981";
    context.lineWidth = 2.5;
    context.shadowColor = "rgba(16, 185, 129, 0.35)";
    context.shadowBlur = 12;
    roundedRectPath(context, x, y, layout.width, layout.height, radius);
    context.stroke();
    context.restore();
  }

  if (
    wrongFlash &&
    wrongFlash.lane === lane &&
    now < wrongFlash.until
  ) {
    context.fillStyle = "rgba(244, 63, 94, 0.09)";
    roundedRectPath(context, x, y, layout.width, layout.height, radius);
    context.fill();

    context.strokeStyle = "#f43f5e";
    context.lineWidth = 2;
    roundedRectPath(context, x, y, layout.width, layout.height, radius);
    context.stroke();
  }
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
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader
        icon={Target}
        kicker={`Аркада · уровень ${level} · ${info.title}`}
        title="Тир"
        description="Найдите английский перевод русского слова на движущихся карточках."
        onBack={onGoHome}
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200/80 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700">
          <Heart className="h-3.5 w-3.5" aria-hidden="true" />3 жизни
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700">
          <Target className="h-3.5 w-3.5" aria-hidden="true" />
          10 слов
        </span>
      </PageHeader>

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
  const sizeRef = useRef<ArenaSize>({ width: 960, height: 420, dpr: 1 });
  const positionsRef = useRef<TargetPosition[]>(makeTargetPositions(960));
  const particlesRef = useRef<Particle[]>([]);
  const explodedLaneRef = useRef<number | null>(null);
  const wrongLaneRef = useRef<WrongLaneFlash | null>(null);
  const revealCorrectRef = useRef(false);
  const advanceTimerRef = useRef<number | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastFrameRef = useRef(0);

  const currentQuestion = questions[questionIndex] ?? questions[0];

  const resetPositions = useCallback(() => {
    positionsRef.current = makeTargetPositions(sizeRef.current.width);
    explodedLaneRef.current = null;
    revealCorrectRef.current = false;
    wrongLaneRef.current = null;
    particlesRef.current = [];
  }, []);

  const finishRound = useCallback((encounteredCount: number) => {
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
  }, []);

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
    const particles: Particle[] = [];
    for (let index = 0; index < 28; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 70 + Math.random() * 230;
      const life = 0.45 + Math.random() * 0.45;
      particles.push({
        x: centerX + (Math.random() - 0.5) * 20,
        y: centerY + (Math.random() - 0.5) * 12,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        life,
        maxLife: life,
        size: 2 + Math.random() * 2.6,
        color:
          PARTICLE_COLORS[
            Math.floor(Math.random() * PARTICLE_COLORS.length)
          ] ?? "#10b981",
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
      const metrics = getLaneMetrics(sizeRef.current.height);

      phaseRef.current = "resolving";
      playShoot();

      const nextStats: RoundStats = {
        ...statsRef.current,
        shots: statsRef.current.shots + 1,
        hits: statsRef.current.hits + (isCorrect ? 1 : 0),
        misses: statsRef.current.misses + (isCorrect ? 0 : 1),
        score: statsRef.current.score + (isCorrect ? 100 : 0),
        lives: Math.max(
          0,
          statsRef.current.lives - (isCorrect ? 0 : 1),
        ),
      };
      statsRef.current = nextStats;
      setStats(nextStats);

      onAnswer(question.word.id, isCorrect);

      if (isCorrect && safeLane !== null && lanePosition) {
        playHit();
        explodedLaneRef.current = safeLane;
        spawnExplosion(
          lanePosition.x,
          metrics.top + safeLane * metrics.laneHeight +
            metrics.laneHeight / 2,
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

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const width = Math.max(280, Math.round(rect.width));
      const height = Math.max(300, Math.round(rect.height));
      const pixelWidth = Math.round(width * dpr);
      const pixelHeight = Math.round(height * dpr);

      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        const previousWidth = sizeRef.current.width;
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
        if (previousWidth > 0 && previousWidth !== width) {
          const ratio = width / previousWidth;
          positionsRef.current.forEach((position) => {
            position.x *= ratio;
          });
        }
        sizeRef.current = { width, height, dpr };
      }
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    window.addEventListener("resize", resize);

    const draw = (now: number) => {
      const context = canvas.getContext("2d");
      if (!context) return;

      const deltaSeconds = Math.min(
        0.05,
        Math.max(0.001, (now - (lastFrameRef.current || now)) / 1000),
      );
      lastFrameRef.current = now;

      const { width, height, dpr } = sizeRef.current;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);

      const metrics = drawArena(context, width, height);
      const question = questionsRef.current[questionIndexRef.current];

      if (question) {
        const layouts = measureTargetLayouts(
          context,
          width,
          metrics,
          question.targets,
        );

        positionsRef.current.forEach((position, lane) => {
          const layout = layouts[lane];
          if (!layout) return;
          position.x += position.direction * position.speed * deltaSeconds;

          const half = layout.width / 2;
          const minX = Math.min(width / 2, half + 14);
          const maxX = Math.max(width / 2, width - half - 14);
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
          const layout = layouts[lane];
          const position = positionsRef.current[lane];
          if (!layout || !position) return;

          const y =
            metrics.top +
            lane * metrics.laneHeight +
            (metrics.laneHeight - layout.height) / 2;
          drawTarget(
            context,
            target,
            layout,
            position.x - layout.width / 2,
            y,
            lane,
            now,
            revealCorrectRef.current,
            wrongLaneRef.current,
          );
        });
      }

      const particles = particlesRef.current;
      if (particles.length > 0) {
        particlesRef.current = particles.filter((particle) => {
          particle.life -= deltaSeconds;
          if (particle.life <= 0) return false;
          particle.vy += 260 * deltaSeconds;
          particle.x += particle.vx * deltaSeconds;
          particle.y += particle.vy * deltaSeconds;
          context.globalAlpha = Math.max(
            0,
            particle.life / particle.maxLife,
          );
          context.fillStyle = particle.color;
          context.beginPath();
          context.arc(
            particle.x,
            particle.y,
            particle.size,
            0,
            Math.PI * 2,
          );
          context.fill();
          return true;
        });
        context.globalAlpha = 1;
      }

      animationFrameRef.current = requestAnimationFrame(draw);
    };

    animationFrameRef.current = requestAnimationFrame(draw);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.repeat ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        document.querySelector('[aria-modal="true"]')
      ) {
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
    const rect = canvas.getBoundingClientRect();
    const y = event.clientY - rect.top;
    const metrics = getLaneMetrics(rect.height);

    if (
      y < metrics.top ||
      y > metrics.top + TARGET_COUNT * metrics.laneHeight
    ) {
      handleShot(null);
      return;
    }

    const lane = Math.min(
      TARGET_COUNT - 1,
      Math.max(0, Math.floor((y - metrics.top) / metrics.laneHeight)),
    );
    handleShot(lane);
  };

  const handleCanvasMove = (event: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (phaseRef.current !== "playing") {
      canvas.style.cursor = "default";
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const y = event.clientY - rect.top;
    const metrics = getLaneMetrics(rect.height);
    const insideLanes =
      y >= metrics.top &&
      y <= metrics.top + TARGET_COUNT * metrics.laneHeight;
    canvas.style.cursor = insideLanes ? "pointer" : "default";
  };

  if (!currentQuestion) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm">
        <p className="text-sm text-slate-500">
          В выбранном уровне нет слов для игры.
        </p>
        <button
          type="button"
          onClick={onGoHome}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 active:scale-95"
        >
          <ArrowLeft className="h-4 w-4" />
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
    <div>
      <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-600">
              Найдите перевод
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {currentQuestion.word.ru}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Кликните по карточке с английским словом.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-500">
              Очки
              <strong className="text-sm tabular-nums text-slate-900">
                {stats.score}
              </strong>
            </span>

            <span
              role="img"
              aria-label={`Жизней: ${stats.lives}`}
              className="inline-flex items-center gap-1 rounded-full border border-rose-200/80 bg-rose-50 px-3 py-2"
            >
              {Array.from({ length: 3 }, (_, index) => (
                <Heart
                  key={index}
                  className={`h-3.5 w-3.5 ${
                    index < stats.lives
                      ? "fill-rose-500 text-rose-500"
                      : "fill-transparent text-rose-200"
                  }`}
                  strokeWidth={2}
                  aria-hidden="true"
                />
              ))}
            </span>

            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-500">
              Точность
              <strong className="text-sm tabular-nums text-slate-900">
                {accuracy}%
              </strong>
            </span>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <ProgressBar
            value={
              (Math.min(questionIndex + 1, questions.length) /
                questions.length) *
              100
            }
            label="Пройдено мишеней"
            className="flex-1"
          />
          <span className="shrink-0 text-xs font-medium tabular-nums text-slate-500">
            {Math.min(questionIndex + 1, questions.length)} /{" "}
            {questions.length}
          </span>
        </div>
      </div>

      <div className="relative mt-5 overflow-hidden rounded-3xl border border-slate-200/80 bg-indigo-50/30 shadow-sm">
        <canvas
          ref={canvasRef}
          width={960}
          height={420}
          onClick={handleCanvasClick}
          onMouseMove={handleCanvasMove}
          className="block h-[360px] w-full touch-manipulation sm:h-[420px]"
          aria-label="Игровое поле: пять движущихся карточек с английскими словами. Кликните по карточке или нажмите клавишу от 1 до 5."
        />

        {feedback ? (
          <div
            role="status"
            aria-live="polite"
            className={`pointer-events-none absolute inset-x-3 bottom-3 mx-auto flex max-w-md animate-card-in items-start gap-2.5 rounded-2xl border bg-white/95 px-4 py-3 shadow-lg backdrop-blur ${
              feedback.kind === "hit"
                ? "border-emerald-200"
                : "border-rose-200"
            }`}
          >
            <span
              className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-white ${
                feedback.kind === "hit" ? "bg-emerald-500" : "bg-rose-500"
              }`}
            >
              {feedback.kind === "hit" ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <p
                className={`text-sm font-semibold ${
                  feedback.kind === "hit"
                    ? "text-emerald-900"
                    : "text-rose-900"
                }`}
              >
                {feedback.title}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                {feedback.detail}
              </p>
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <MousePointer2 className="h-3.5 w-3.5" aria-hidden="true" />
          Кликните по карточке
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
          1–5 — быстрый выбор
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Heart className="h-3.5 w-3.5" aria-hidden="true" />
          Ошибка отнимает жизнь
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
  const statItems = [
    { label: "Очки", value: String(stats.score) },
    { label: "Точность", value: `${accuracy}%` },
    { label: "Попадания", value: String(stats.hits) },
    { label: "Промахи", value: String(stats.misses) },
  ];

  return (
    <Modal
      title="Результаты раунда"
      size="lg"
      onClose={onGoHome}
      footer={
        <>
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 active:scale-95"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Ещё раунд
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 active:scale-95"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            В обзор
          </button>
        </>
      }
    >
      <div className="text-center">
        <span
          className={`mx-auto grid h-16 w-16 place-items-center rounded-full ${
            success
              ? "bg-emerald-50 text-emerald-600"
              : "bg-indigo-50 text-indigo-600"
          }`}
        >
          <Trophy className="h-7 w-7" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-xl font-bold tracking-tight text-slate-900">
          {success ? "Отличный раунд!" : "Раунд завершён"}
        </h2>
        <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-slate-500">
          {success
            ? "Вы уверенно находите английские слова. Продолжайте тренировку."
            : "Загляните в карточки и попробуйте снова — меткость приходит с практикой."}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {statItems.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5 text-center"
          >
            <span className="block text-[11px] font-medium text-slate-500">
              {item.label}
            </span>
            <strong className="mt-0.5 block text-lg font-semibold tabular-nums text-slate-900">
              {item.value}
            </strong>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            Обновлённый прогресс
          </h3>
          <span className="text-xs text-slate-400">
            {result.encountered.length} из {result.totalQuestions}
          </span>
        </div>

        <div className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1">
          {result.encountered.map((word) => {
            const entry = progress[word.id];
            const mastery = entry?.mastery ?? 0;
            return (
              <div
                key={word.id}
                className="rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-sm font-medium text-slate-800">
                    {word.en}
                    <span className="ml-2 text-xs font-normal text-slate-400">
                      {word.ru}
                    </span>
                  </p>
                  <span className="shrink-0 text-[11px] font-medium tabular-nums text-slate-500">
                    {mastery}%
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <ProgressBar
                    value={mastery}
                    label={`Мастерство: ${word.en}`}
                    size="sm"
                    tone={mastery >= 80 ? "emerald" : "indigo"}
                    className="flex-1"
                  />
                  <span className="inline-flex shrink-0 items-center gap-1 text-[10px] tabular-nums text-slate-400">
                    <Check
                      className="h-3 w-3 text-emerald-500"
                      aria-hidden="true"
                    />
                    {entry?.correctCount ?? 0}
                    <X
                      className="ml-0.5 h-3 w-3 text-rose-400"
                      aria-hidden="true"
                    />
                    {entry?.wrongCount ?? 0}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}
