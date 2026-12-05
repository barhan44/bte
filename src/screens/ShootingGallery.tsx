import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  ArrowLeft,
  Check,
  CircleHelp,
  CornerDownLeft,
  Crosshair,
  Flame,
  Heart,
  Keyboard,
  Lightbulb,
  RotateCcw,
  Target,
  Trophy,
  X,
} from "lucide-react";
import type { CourseId, WordItem } from "../types/domain";
import {
  buildGalleryPrompt,
  countAnswerLetters,
  normalizeAnswer,
  type GalleryPrompt,
} from "../services/expressionGame";
import {
  selectWordsForStudy,
  type ProgressMap,
} from "../services/storageService";
import {
  playClick,
  playHit,
  playMiss,
  playShoot,
  playWin,
  speakText,
} from "../services/soundService";
import { ExpressionCategoryBadge } from "../components/ExpressionCategoryBadge";
import { Modal } from "../components/Modal";
import { PageHeader } from "../components/PageHeader";
import { ProgressBar } from "../components/ProgressBar";

interface ShootingGalleryProps {
  courseId: CourseId;
  level: number;
  levelTitle: string;
  words: WordItem[];
  progress: ProgressMap;
  onAnswer: (wordId: number, correct: boolean) => void;
  onGoHome: () => void;
}

interface GalleryQuestion {
  word: WordItem;
  prompt: GalleryPrompt;
}

interface RoundStats {
  lives: number;
  score: number;
  hits: number;
  misses: number;
  shots: number;
  combo: number;
  bestCombo: number;
}

interface RoundResult {
  stats: RoundStats;
  encountered: WordItem[];
  totalQuestions: number;
}

type FeedbackKind = "hit" | "miss" | "typo";

interface Feedback {
  kind: FeedbackKind;
  title: string;
  detail: string;
}

interface Beam {
  startTime: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
}

interface Ripple {
  startTime: number;
  x: number;
  y: number;
  color: string;
}

interface ScorePopup {
  startTime: number;
  life: number;
  x: number;
  y: number;
  text: string;
  color: string;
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

interface ShakeState {
  until: number;
  magnitude: number;
}

interface ArenaSize {
  width: number;
  height: number;
  dpr: number;
}

interface TargetGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
}

type GamePhase = "playing" | "resolving" | "finished";

const ROUND_SIZE = 10;
const RAIL_COUNT = 3;
const TARGET_HEIGHT = 108;
const BASE_POINTS = 100;
const TARGET_MIN_MS = 10000;
const TARGET_MAX_MS = 12000;
const BEAM_MS = 160;
const RIPPLE_MS = 420;
const SHAKE_MS = 110;
const UI_FONT =
  '"Inter Variable", "Inter", -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif';
const HIT_COLORS = ["#10b981", "#34d399", "#6ee7b7", "#818cf8", "#c7d2fe"];
const MISS_COLORS = ["#f43f5e", "#fb7185", "#fda4af", "#fecdd3"];
const TYPO_COLORS = ["#f59e0b", "#fbbf24", "#fde68a"];

const INITIAL_STATS: RoundStats = {
  lives: 3,
  score: 0,
  hits: 0,
  misses: 0,
  shots: 0,
  combo: 0,
  bestCombo: 0,
};

function maskHint(value: string, revealed: number): string {
  let index = 0;
  return value
    .split(/\s+/)
    .map((part) =>
      Array.from(part)
        .map((char) => {
          if (!/[A-Za-z]/.test(char)) return char;
          index += 1;
          return index <= revealed ? char.toLowerCase() : "_";
        })
        .join(" "),
    )
    .join("   ");
}

function levenshtein(a: string, b: string): number {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    let diagonal = row[0] ?? 0;
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const up = row[j] ?? 0;
      const left = row[j - 1] ?? 0;
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(up + 1, left + 1, diagonal + cost);
      diagonal = up;
    }
  }
  return row[b.length] ?? 0;
}

function buildQuestions(
  levelWords: WordItem[],
  progress: ProgressMap,
): GalleryQuestion[] {
  return selectWordsForStudy(
    levelWords,
    progress,
    Math.min(ROUND_SIZE, levelWords.length),
  ).map((word) => ({
    word,
    prompt: buildGalleryPrompt(word),
  }));
}

function answerDetail(prompt: GalleryPrompt): string {
  return prompt.masked
    ? `${prompt.expected} · ${prompt.fullExpression}`
    : prompt.expected;
}

function laneCenterY(height: number, lane: number): number {
  const top = Math.max(
    TARGET_HEIGHT / 2 + 10,
    Math.round(height * 0.16),
  );
  const bottom = height - 108;
  const spacing = (bottom - top) / (RAIL_COUNT - 1);
  return top + spacing * Math.min(lane, RAIL_COUNT - 1);
}

function targetWidthFor(width: number): number {
  return Math.min(340, Math.max(240, Math.round(width * 0.42)));
}

function getTargetGeometry(
  width: number,
  height: number,
  lane: number,
  progress: number,
): TargetGeometry {
  const targetWidth = targetWidthFor(width);
  const x = 18 + progress * (width - targetWidth - 36);
  const y = laneCenterY(height, lane) - TARGET_HEIGHT / 2;
  return {
    x,
    y,
    width: targetWidth,
    height: TARGET_HEIGHT,
    centerX: x + targetWidth / 2,
    centerY: y + TARGET_HEIGHT / 2,
  };
}

function getTurretBase(width: number, height: number): {
  x: number;
  y: number;
} {
  return { x: width / 2, y: height - 36 };
}

function getTurretMuzzle(
  width: number,
  height: number,
  aimX: number,
  aimY: number,
): { x: number; y: number } {
  const base = getTurretBase(width, height);
  const angle = Math.atan2(aimY - base.y, aimX - base.x);
  return {
    x: base.x + Math.cos(angle) * 32,
    y: base.y + Math.sin(angle) * 32,
  };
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

function wrapCanvasText(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  let index = 0;

  while (index < words.length) {
    const word = words[index]!;
    const candidate = current ? `${current} ${word}` : word;
    if (context.measureText(candidate).width <= maxWidth) {
      current = candidate;
      index += 1;
      continue;
    }
    if (current) {
      lines.push(current);
      current = "";
      continue;
    }

    let truncated = word;
    while (
      truncated.length > 1 &&
      context.measureText(`${truncated}…`).width > maxWidth
    ) {
      truncated = truncated.slice(0, -1);
    }
    lines.push(`${truncated}…`);
    index += 1;
  }

  if (current) lines.push(current);
  if (lines.length <= maxLines) return lines;

  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1] ?? "";
  while (
    last.length > 1 &&
    context.measureText(`${last}…`).width > maxWidth
  ) {
    last = last.slice(0, -1);
  }
  kept[maxLines - 1] = `${last}…`;
  return kept;
}

function drawArena(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  const gradient = context.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#eef2ff");
  gradient.addColorStop(0.55, "#f8fafc");
  gradient.addColorStop(1, "#e0e7ff");
  context.fillStyle = gradient;
  context.fillRect(-10, -10, width + 20, height + 20);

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
    height * 0.9,
    Math.min(200, width * 0.3),
    0,
    Math.PI * 2,
  );
  context.fill();
}

function drawRails(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  activeLane: number,
): void {
  for (let lane = 0; lane < RAIL_COUNT; lane += 1) {
    const y = laneCenterY(height, lane) + TARGET_HEIGHT / 2 + 8;
    const active = lane === activeLane;

    context.save();
    context.strokeStyle = active
      ? "rgba(79, 70, 229, 0.30)"
      : "rgba(100, 116, 139, 0.18)";
    context.lineWidth = active ? 2 : 1;
    context.setLineDash([6, 8]);
    context.beginPath();
    context.moveTo(16, y);
    context.lineTo(width - 16, y);
    context.stroke();
    context.setLineDash([]);

    if (active) {
      for (let x = 30; x < width - 24; x += 54) {
        context.strokeStyle = "rgba(79, 70, 229, 0.16)";
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(x, y - 3);
        context.lineTo(x, y + 3);
        context.stroke();
      }
    }

    context.fillStyle = active
      ? "rgba(79, 70, 229, 0.35)"
      : "rgba(100, 116, 139, 0.25)";
    context.beginPath();
    context.arc(16, y, 2.5, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.arc(width - 16, y, 2.5, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }
}

function drawLockReticle(
  context: CanvasRenderingContext2D,
  layout: TargetGeometry,
  color: string,
  now: number,
): void {
  const pad = 9;
  const length = 16;
  const x = layout.x - pad;
  const y = layout.y - pad;
  const right = layout.x + layout.width + pad;
  const bottom = layout.y + layout.height + pad;

  context.save();
  context.strokeStyle = color;
  context.lineWidth = 2.5;
  context.lineCap = "round";
  context.globalAlpha = 0.68 + Math.sin(now / 130) * 0.22;

  context.beginPath();
  context.moveTo(x, y + length);
  context.lineTo(x, y);
  context.lineTo(x + length, y);

  context.moveTo(right - length, y);
  context.lineTo(right, y);
  context.lineTo(right, y + length);

  context.moveTo(x, bottom - length);
  context.lineTo(x, bottom);
  context.lineTo(x + length, bottom);

  context.moveTo(right - length, bottom);
  context.lineTo(right, bottom);
  context.lineTo(right, bottom - length);
  context.stroke();
  context.restore();
}

function drawTarget(
  context: CanvasRenderingContext2D,
  layout: TargetGeometry,
  text: string,
  subtext: string | undefined,
  progress: number,
  now: number,
  locked: boolean,
  exact: boolean,
): void {
  const { x, y, width, height, centerX } = layout;
  const radius = height / 2;
  const remaining = Math.max(0, 1 - progress);

  context.save();
  context.shadowColor = "rgba(15, 23, 42, 0.12)";
  context.shadowBlur = 18;
  context.shadowOffsetY = 7;
  context.fillStyle = "#ffffff";
  roundedRectPath(context, x, y, width, height, radius);
  context.fill();
  context.restore();

  const borderColor =
    remaining > 0.5
      ? "#e2e8f0"
      : remaining > 0.25
        ? "#fcd34d"
        : "#fda4af";
  context.strokeStyle = borderColor;
  context.lineWidth = remaining > 0.5 ? 1 : 1.5;
  roundedRectPath(context, x, y, width, height, radius);
  context.stroke();

  const fontSize = width < 260 ? 15 : 17;
  const lineHeight = fontSize + 4;
  context.font = `600 ${fontSize}px ${UI_FONT}`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = "#0f172a";

  const lines = wrapCanvasText(
    context,
    text,
    width - 32,
    2,
  );
  const subFontSize = 11;
  const subLineHeight = 13;
  const subLines = subtext
    ? wrapCanvasText(context, subtext, width - 32, 2)
    : [];
  const gap = subLines.length > 0 ? 4 : 0;
  const subBlockHeight = subLines.length * subLineHeight;
  const textBlockHeight =
    lines.length * lineHeight + gap + subBlockHeight;
  const availableTop = y + 10;
  const availableHeight = height - 34;
  const textTop =
    availableTop + Math.max(0, (availableHeight - textBlockHeight) / 2);

  lines.forEach((line, index) => {
    context.fillText(
      line,
      centerX,
      textTop + lineHeight / 2 + index * lineHeight,
    );
  });

  if (subLines.length > 0) {
    context.font = `500 ${subFontSize}px ${UI_FONT}`;
    context.fillStyle = "#64748b";
    const subTop = textTop + lines.length * lineHeight + gap;
    subLines.forEach((line, index) => {
      context.fillText(
        line,
        centerX,
        subTop + subLineHeight / 2 + index * subLineHeight,
      );
    });
  }

  const barX = x + 20;
  const barWidth = width - 40;
  const barY = y + height - 16;
  context.fillStyle = "rgba(226, 232, 240, 0.9)";
  roundedRectPath(context, barX, barY, barWidth, 5, 2.5);
  context.fill();

  const fillColor =
    remaining > 0.5
      ? "#10b981"
      : remaining > 0.25
        ? "#f59e0b"
        : "#f43f5e";
  const fillWidth = Math.max(0, barWidth * remaining);
  if (fillWidth > 1) {
    context.fillStyle = fillColor;
    roundedRectPath(context, barX, barY, fillWidth, 5, 2.5);
    context.fill();
  }

  if (locked) {
    drawLockReticle(
      context,
      layout,
      exact ? "#10b981" : "#4f46e5",
      now,
    );
  }
}

function drawAimLine(
  context: CanvasRenderingContext2D,
  start: { x: number; y: number },
  end: { x: number; y: number },
  color: string,
  now: number,
): void {
  context.save();
  context.strokeStyle = color;
  context.globalAlpha = 0.32;
  context.lineWidth = 1.5;
  context.setLineDash([5, 7]);
  context.lineDashOffset = -((now / 55) % 12);
  context.beginPath();
  context.moveTo(start.x, start.y);
  context.lineTo(end.x, end.y);
  context.stroke();
  context.restore();
}

function drawTurret(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  aimX: number,
  aimY: number,
): { x: number; y: number } {
  const base = getTurretBase(width, height);
  const angle = Math.atan2(aimY - base.y, aimX - base.x);
  const muzzle = {
    x: base.x + Math.cos(angle) * 32,
    y: base.y + Math.sin(angle) * 32,
  };

  context.save();
  const glow = context.createRadialGradient(
    base.x,
    base.y,
    2,
    base.x,
    base.y,
    54,
  );
  glow.addColorStop(0, "rgba(79, 70, 229, 0.18)");
  glow.addColorStop(1, "rgba(79, 70, 229, 0)");
  context.fillStyle = glow;
  context.fillRect(base.x - 60, base.y - 60, 120, 120);

  context.fillStyle = "rgba(15, 23, 42, 0.06)";
  context.beginPath();
  context.ellipse(base.x, base.y + 15, 52, 8, 0, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "#c7d2fe";
  context.lineWidth = 9;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(base.x, base.y);
  context.lineTo(muzzle.x, muzzle.y);
  context.stroke();

  context.strokeStyle = "#4f46e5";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(base.x, base.y);
  context.lineTo(muzzle.x, muzzle.y);
  context.stroke();

  context.fillStyle = "#ffffff";
  context.beginPath();
  context.arc(base.x, base.y, 17, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#e2e8f0";
  context.lineWidth = 1.5;
  context.stroke();

  context.fillStyle = "#4f46e5";
  context.beginPath();
  context.arc(base.x, base.y, 8, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#eef2ff";
  context.beginPath();
  context.arc(base.x - 2.5, base.y - 2.5, 2.2, 0, Math.PI * 2);
  context.fill();
  context.restore();

  return muzzle;
}

export function ShootingGallery({
  courseId,
  level,
  levelTitle,
  words,
  progress,
  onAnswer,
  onGoHome,
}: ShootingGalleryProps) {
  const [roundNumber, setRoundNumber] = useState(1);
  const roundSize = Math.min(ROUND_SIZE, words.length);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader
        icon={Target}
        kicker={`Аркада · уровень ${level} · ${levelTitle}`}
        title="Тир"
        description={
          courseId === "expressions"
            ? "На мишени — значение выражения или фраза с пропуском. Введите ответ в консоль и нажмите Enter."
            : "Мишень с русским словом едет по рельсу. Введите английский перевод в консоль и нажмите Enter."
        }
        onBack={onGoHome}
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200/80 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700">
          <Heart className="h-3.5 w-3.5" aria-hidden="true" />3 жизни
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700">
          <Target className="h-3.5 w-3.5" aria-hidden="true" />
          {roundSize} целей
        </span>
      </PageHeader>

      <GalleryRound
        key={roundNumber}
        levelWords={words}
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
  progress: ProgressMap;
  onAnswer: (wordId: number, correct: boolean) => void;
  onGoHome: () => void;
  onRestart: () => void;
}

function GalleryRound({
  levelWords,
  progress,
  onAnswer,
  onGoHome,
  onRestart,
}: GalleryRoundProps) {
  const [questions] = useState<GalleryQuestion[]>(() =>
    buildQuestions(levelWords, progress),
  );
  const [questionIndex, setQuestionIndex] = useState(0);
  const [stats, setStats] = useState<RoundStats>(INITIAL_STATS);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [result, setResult] = useState<RoundResult | null>(null);
  const [answer, setAnswer] = useState("");
  const [resolving, setResolving] = useState(false);
  const [hintCount, setHintCount] = useState(0);
  const [inputShake, setInputShake] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const questionsRef = useRef(questions);
  const questionIndexRef = useRef(0);
  const phaseRef = useRef<GamePhase>("playing");
  const statsRef = useRef<RoundStats>(INITIAL_STATS);
  const sizeRef = useRef<ArenaSize>({ width: 900, height: 340, dpr: 1 });
  const spawnTimeRef = useRef(0);
  const targetDurationRef = useRef(TARGET_MIN_MS);
  const frozenProgressRef = useRef(0);
  const hideTargetRef = useRef(false);
  const typoGraceRef = useRef(false);
  const hintCountRef = useRef(0);
  const typedRef = useRef("");
  const escapeTimerRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const inputShakeTimerRef = useRef<number | null>(null);
  const escapeHandlerRef = useRef<() => void>(() => {});
  const particlesRef = useRef<Particle[]>([]);
  const beamsRef = useRef<Beam[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);
  const popupsRef = useRef<ScorePopup[]>([]);
  const shakeRef = useRef<ShakeState>({ until: 0, magnitude: 0 });
  const animationFrameRef = useRef<number | null>(null);
  const lastFrameRef = useRef(0);

  const currentQuestion = questions[questionIndex] ?? questions[0];
  const currentPrompt = currentQuestion?.prompt;
  const primary = currentPrompt?.expected ?? "";
  const letterTotal = countAnswerLetters(primary);
  const accuracy =
    stats.shots > 0 ? Math.round((stats.hits / stats.shots) * 100) : 0;

  const focusInput = useCallback(() => {
    window.setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  const clearEscapeTimer = useCallback(() => {
    if (escapeTimerRef.current !== null) {
      window.clearTimeout(escapeTimerRef.current);
      escapeTimerRef.current = null;
    }
  }, []);

  const triggerShake = useCallback((magnitude: number) => {
    shakeRef.current = {
      until: performance.now() + SHAKE_MS,
      magnitude,
    };
  }, []);

  const addBeam = useCallback(
    (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
    ) => {
      beamsRef.current = [
        ...beamsRef.current,
        { startTime: performance.now(), x1, y1, x2, y2, color },
      ];
    },
    [],
  );

  const addRipple = useCallback((x: number, y: number, color: string) => {
    ripplesRef.current = [
      ...ripplesRef.current,
      { startTime: performance.now(), x, y, color },
    ];
  }, []);

  const addPopup = useCallback(
    (x: number, y: number, text: string, color: string) => {
      popupsRef.current = [
        ...popupsRef.current,
        {
          startTime: performance.now(),
          life: 950,
          x,
          y,
          text,
          color,
        },
      ];
    },
    [],
  );

  const spawnBurst = useCallback(
    (x: number, y: number, colors: string[], count: number) => {
      const particles: Particle[] = [];
      for (let index = 0; index < count; index += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 70 + Math.random() * 230;
        const life = 0.45 + Math.random() * 0.45;
        particles.push({
          x: x + (Math.random() - 0.5) * 20,
          y: y + (Math.random() - 0.5) * 12,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          life,
          maxLife: life,
          size: 2 + Math.random() * 2.6,
          color:
            colors[Math.floor(Math.random() * colors.length)] ?? "#10b981",
        });
      }
      particlesRef.current = [...particlesRef.current, ...particles];
    },
    [],
  );

  const triggerInputShake = useCallback(() => {
    setInputShake(false);
    if (inputShakeTimerRef.current !== null) {
      window.clearTimeout(inputShakeTimerRef.current);
    }
    window.requestAnimationFrame(() => {
      setInputShake(true);
      inputShakeTimerRef.current = window.setTimeout(() => {
        setInputShake(false);
        inputShakeTimerRef.current = null;
      }, 400);
    });
  }, []);

  const finishRound = useCallback((encounteredCount: number) => {
    if (phaseRef.current === "finished") return;
    phaseRef.current = "finished";
    if (escapeTimerRef.current !== null) {
      window.clearTimeout(escapeTimerRef.current);
      escapeTimerRef.current = null;
    }
    const finalStats = statsRef.current;
    setResolving(true);
    setResult({
      stats: finalStats,
      encountered: questionsRef.current
        .slice(0, encounteredCount)
        .map((question) => question.word),
      totalQuestions: questionsRef.current.length,
    });
    if (finalStats.lives > 0) playWin();
  }, []);

  const beginTarget = useCallback((nextIndex: number) => {
    if (questionsRef.current.length === 0) return;
    if (escapeTimerRef.current !== null) {
      window.clearTimeout(escapeTimerRef.current);
      escapeTimerRef.current = null;
    }
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }

    const now = performance.now();
    const duration =
      TARGET_MIN_MS + Math.random() * (TARGET_MAX_MS - TARGET_MIN_MS);

    questionIndexRef.current = nextIndex;
    setQuestionIndex(nextIndex);
    phaseRef.current = "playing";
    setResolving(false);
    setAnswer("");
    typedRef.current = "";
    setFeedback(null);
    setHintCount(0);
    hintCountRef.current = 0;
    typoGraceRef.current = false;
    hideTargetRef.current = false;
    frozenProgressRef.current = 0;
    particlesRef.current = [];
    beamsRef.current = [];
    ripplesRef.current = [];
    popupsRef.current = [];
    setInputShake(false);
    spawnTimeRef.current = now;
    targetDurationRef.current = duration;

    escapeTimerRef.current = window.setTimeout(() => {
      escapeTimerRef.current = null;
      escapeHandlerRef.current();
    }, duration);

    focusInput();
  }, [focusInput]);

  const scheduleAdvance = useCallback(
    (answeredIndex: number, delayMs: number) => {
      clearEscapeTimer();
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
      advanceTimerRef.current = window.setTimeout(() => {
        advanceTimerRef.current = null;
        const finalStats = statsRef.current;
        const wasLast =
          answeredIndex >= questionsRef.current.length - 1;
        if (finalStats.lives <= 0 || wasLast) {
          finishRound(answeredIndex + 1);
          return;
        }
        beginTarget(answeredIndex + 1);
      }, delayMs);
    },
    [beginTarget, clearEscapeTimer, finishRound],
  );

  const handleEscape = useCallback(() => {
    if (phaseRef.current !== "playing") return;
    const question = questionsRef.current[questionIndexRef.current];
    if (!question) return;

    phaseRef.current = "resolving";
    setResolving(true);
    frozenProgressRef.current = 1;
    hideTargetRef.current = true;

    const lane = questionIndexRef.current % RAIL_COUNT;
    const layout = getTargetGeometry(
      sizeRef.current.width,
      sizeRef.current.height,
      lane,
      1,
    );

    const nextStats: RoundStats = {
      ...statsRef.current,
      lives: Math.max(0, statsRef.current.lives - 1),
      misses: statsRef.current.misses + 1,
      shots: statsRef.current.shots + 1,
      combo: 0,
    };
    statsRef.current = nextStats;
    setStats(nextStats);

    onAnswer(question.word.id, false);
    playMiss();
    triggerShake(2.5);
    addRipple(layout.centerX, layout.centerY, "#f43f5e");
    spawnBurst(layout.centerX, layout.centerY, MISS_COLORS, 14);
    addPopup(layout.centerX, layout.centerY - 18, "−1", "#f43f5e");
    setFeedback({
      kind: "miss",
      title: "Ушло!",
      detail: `Время вышло! Правильно: ${answerDetail(question.prompt)}`,
    });
    setAnswer("");
    typedRef.current = "";
    triggerInputShake();
    scheduleAdvance(questionIndexRef.current, 1600);
    focusInput();
  }, [
    addPopup,
    addRipple,
    focusInput,
    onAnswer,
    scheduleAdvance,
    spawnBurst,
    triggerInputShake,
    triggerShake,
  ]);

  useEffect(() => {
    escapeHandlerRef.current = handleEscape;
  }, [handleEscape]);

  useEffect(() => {
    beginTarget(0);
    return () => {
      if (escapeTimerRef.current !== null) {
        window.clearTimeout(escapeTimerRef.current);
      }
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
      if (inputShakeTimerRef.current !== null) {
        window.clearTimeout(inputShakeTimerRef.current);
      }
    };
  }, [beginTarget]);

  const applyHint = useCallback(() => {
    if (phaseRef.current !== "playing") return;
    const question = questionsRef.current[questionIndexRef.current];
    if (!question) return;
    const hintWord = question.prompt.expected;
    const total = countAnswerLetters(hintWord);
    if (hintCountRef.current >= total) {
      focusInput();
      return;
    }

    hintCountRef.current += 1;
    setHintCount(hintCountRef.current);
    if (statsRef.current.combo > 0) {
      const nextStats: RoundStats = { ...statsRef.current, combo: 0 };
      statsRef.current = nextStats;
      setStats(nextStats);
    }
    playClick();
    focusInput();
  }, [focusInput]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (phaseRef.current !== "playing") {
      focusInput();
      return;
    }
    const question = questionsRef.current[questionIndexRef.current];
    if (!question) return;

    const raw = answer.trim();
    if (!raw) {
      focusInput();
      return;
    }

    const accepted = question.prompt.accepted;
    const normalized = normalizeAnswer(raw);
    const now = performance.now();
    const progressNow = Math.min(
      1,
      Math.max(
        0,
        (now - spawnTimeRef.current) / targetDurationRef.current,
      ),
    );
    const lane = questionIndexRef.current % RAIL_COUNT;
    const layout = getTargetGeometry(
      sizeRef.current.width,
      sizeRef.current.height,
      lane,
      progressNow,
    );
    const muzzle = getTurretMuzzle(
      sizeRef.current.width,
      sizeRef.current.height,
      layout.centerX,
      layout.centerY,
    );

    if (accepted.includes(normalized)) {
      phaseRef.current = "resolving";
      setResolving(true);
      frozenProgressRef.current = progressNow;
      hideTargetRef.current = true;
      clearEscapeTimer();

      const nextCombo = statsRef.current.combo + 1;
      const points = BASE_POINTS * nextCombo;
      const nextStats: RoundStats = {
        ...statsRef.current,
        hits: statsRef.current.hits + 1,
        shots: statsRef.current.shots + 1,
        score: statsRef.current.score + points,
        combo: nextCombo,
        bestCombo: Math.max(statsRef.current.bestCombo, nextCombo),
      };
      statsRef.current = nextStats;
      setStats(nextStats);

      onAnswer(question.word.id, true);
      playShoot();
      playHit();
      speakText(question.prompt.fullExpression);
      addBeam(
        muzzle.x,
        muzzle.y,
        layout.centerX,
        layout.centerY,
        "#10b981",
      );
      addRipple(layout.centerX, layout.centerY, "#10b981");
      spawnBurst(layout.centerX, layout.centerY, HIT_COLORS, 34);
      triggerShake(3);
      addPopup(
        layout.centerX,
        layout.centerY - 20,
        `+${points}${nextCombo > 1 ? ` ×${nextCombo}` : ""}`,
        "#10b981",
      );
      setFeedback({
        kind: "hit",
        title: "Точно в цель!",
        detail: `+${points} очков${nextCombo > 1 ? ` · серия ×${nextCombo}` : ""}`,
      });
      setAnswer("");
      typedRef.current = "";
      scheduleAdvance(questionIndexRef.current, 1100);
      focusInput();
      return;
    }

    const distance = Math.min(
      ...accepted.map((candidate) => levenshtein(normalized, candidate)),
    );

    if (distance === 1 && !typoGraceRef.current) {
      typoGraceRef.current = true;
      playShoot();
      playMiss();

      if (statsRef.current.combo > 0) {
        const nextStats: RoundStats = {
          ...statsRef.current,
          combo: 0,
        };
        statsRef.current = nextStats;
        setStats(nextStats);
      }

      addBeam(
        muzzle.x,
        muzzle.y,
        layout.centerX,
        layout.centerY,
        "#f59e0b",
      );
      addRipple(layout.centerX, layout.centerY, "#f59e0b");
      spawnBurst(layout.centerX, layout.centerY, TYPO_COLORS, 12);
      triggerShake(1.5);
      triggerInputShake();
      setFeedback({
        kind: "typo",
        title: "Почти!",
        detail: "Проверьте орфографию — попробуйте ещё раз.",
      });
      focusInput();
      return;
    }

    phaseRef.current = "resolving";
    setResolving(true);
    frozenProgressRef.current = progressNow;
    clearEscapeTimer();

    const nextStats: RoundStats = {
      ...statsRef.current,
      lives: Math.max(0, statsRef.current.lives - 1),
      misses: statsRef.current.misses + 1,
      shots: statsRef.current.shots + 1,
      combo: 0,
    };
    statsRef.current = nextStats;
    setStats(nextStats);

    onAnswer(question.word.id, false);
    playShoot();
    playMiss();
    addBeam(
      muzzle.x,
      muzzle.y,
      layout.centerX,
      layout.centerY,
      "#f43f5e",
    );
    addRipple(layout.centerX, layout.centerY, "#f43f5e");
    spawnBurst(layout.centerX, layout.centerY, MISS_COLORS, 18);
    triggerShake(2.5);
    addPopup(
      layout.centerX,
      layout.centerY - 18,
      "−1",
      "#f43f5e",
    );
    setFeedback({
      kind: "miss",
      title: "Мимо!",
      detail: `Правильно: ${answerDetail(question.prompt)}`,
    });
    setAnswer("");
    typedRef.current = "";
    triggerInputShake();
    scheduleAdvance(questionIndexRef.current, 1600);
    focusInput();
  };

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
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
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

      const shake = shakeRef.current;
      let offsetX = 0;
      let offsetY = 0;
      if (now < shake.until) {
        const strength =
          shake.magnitude * (0.6 + Math.random() * 0.4);
        offsetX = (Math.random() * 2 - 1) * strength;
        offsetY = (Math.random() * 2 - 1) * strength;
      }

      context.save();
      context.translate(offsetX, offsetY);
      drawArena(context, width, height);

      const question = questionsRef.current[questionIndexRef.current];
      const lane = questionIndexRef.current % RAIL_COUNT;
      const playing = phaseRef.current === "playing";
      const timedProgress = Math.min(
        1,
        Math.max(
          0,
          (now - spawnTimeRef.current) /
            (targetDurationRef.current || TARGET_MIN_MS),
        ),
      );
      const progressNow = playing
        ? timedProgress
        : frozenProgressRef.current;

      drawRails(context, width, height, lane);

      if (question) {
        const layout = getTargetGeometry(
          width,
          height,
          lane,
          progressNow,
        );
        const typed = typedRef.current.trim();
        const exact =
          typed.length > 0 &&
          question.prompt.accepted.includes(normalizeAnswer(typed));
        const muzzle = getTurretMuzzle(
          width,
          height,
          layout.centerX,
          layout.centerY,
        );

        if (!hideTargetRef.current) {
          drawTarget(
            context,
            layout,
            question.prompt.targetText,
            question.prompt.targetSubtext,
            progressNow,
            now,
            playing && typed.length > 0,
            exact,
          );
        }

        if (playing && typed.length > 0 && !hideTargetRef.current) {
          drawAimLine(
            context,
            muzzle,
            { x: layout.centerX, y: layout.centerY },
            exact ? "#10b981" : "#4f46e5",
            now,
          );
        }

        drawTurret(
          context,
          width,
          height,
          layout.centerX,
          layout.centerY,
        );
      } else {
        drawTurret(context, width, height, width / 2, height - 200);
      }

      const beamNow = now;
      beamsRef.current = beamsRef.current.filter((beam) => {
        const t = (beamNow - beam.startTime) / BEAM_MS;
        if (t >= 1) return false;
        const headX = beam.x1 + (beam.x2 - beam.x1) * Math.min(1, t * 2.4);
        const headY = beam.y1 + (beam.y2 - beam.y1) * Math.min(1, t * 2.4);

        context.save();
        context.lineCap = "round";
        context.strokeStyle = beam.color;
        context.globalAlpha = 0.16 * (1 - t);
        context.lineWidth = 10;
        context.beginPath();
        context.moveTo(beam.x1, beam.y1);
        context.lineTo(headX, headY);
        context.stroke();

        context.globalAlpha = 0.9 * (1 - t * 0.7);
        context.lineWidth = 2.5;
        context.beginPath();
        context.moveTo(beam.x1, beam.y1);
        context.lineTo(headX, headY);
        context.stroke();

        context.fillStyle = "#ffffff";
        context.beginPath();
        context.arc(headX, headY, 3, 0, Math.PI * 2);
        context.fill();

        context.globalAlpha = (1 - t) * 0.55;
        context.fillStyle = beam.color;
        context.beginPath();
        context.arc(beam.x1, beam.y1, 7 * (1 - t) + 1, 0, Math.PI * 2);
        context.fill();
        context.restore();
        return true;
      });

      ripplesRef.current = ripplesRef.current.filter((ripple) => {
        const t = (beamNow - ripple.startTime) / RIPPLE_MS;
        if (t >= 1) return false;
        context.save();
        context.strokeStyle = ripple.color;
        context.globalAlpha = (1 - t) * 0.65;
        context.lineWidth = 2.5 * (1 - t) + 1;
        context.beginPath();
        context.arc(ripple.x, ripple.y, 8 + t * 44, 0, Math.PI * 2);
        context.stroke();
        context.restore();
        return true;
      });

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

      popupsRef.current = popupsRef.current.filter((popup) => {
        const t = (beamNow - popup.startTime) / popup.life;
        if (t >= 1) return false;
        const rise = 40 * t;
        const alpha =
          t < 0.12 ? t / 0.12 : Math.max(0, 1 - (t - 0.12) / 0.88);

        context.save();
        context.globalAlpha = alpha;
        context.fillStyle = popup.color;
        context.font = `700 20px ${UI_FONT}`;
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.shadowColor = "rgba(15, 23, 42, 0.16)";
        context.shadowBlur = 8;
        context.fillText(
          popup.text,
          popup.x,
          popup.y - rise,
        );
        context.restore();
        return true;
      });

      context.restore();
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

  if (!currentQuestion) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm">
        <p className="text-sm text-slate-500">
          В выбранном уровне нет материала для игры.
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

  const resultAccuracy = result
    ? result.stats.shots > 0
      ? Math.round(
          (result.stats.hits / result.stats.shots) * 100,
        )
      : 0
    : 0;
  const hintWord = maskHint(primary, hintCount);
  const canHint = !resolving && hintCount < letterTotal;
  const multiplier = Math.max(1, stats.combo);
  const isExpression = Boolean(currentQuestion.word.category);
  const isMasked = currentQuestion.prompt.masked;
  const kicker = isMasked
    ? "Вставьте пропущенное слово"
    : isExpression
      ? "Переведите выражение"
      : "Переведите слово";

  return (
    <div>
      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
        <div className="p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-600">
                  {kicker}
                </span>
                {currentQuestion.word.category ? (
                  <ExpressionCategoryBadge
                    category={currentQuestion.word.category}
                  />
                ) : null}
              </div>
              <h2 className="mt-1 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {currentQuestion.word.ru}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {currentQuestion.prompt.instruction}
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
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${
                  multiplier > 1
                    ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 bg-slate-50 text-slate-500"
                }`}
                title="Серия точных ответов"
              >
                <Flame
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                />
                Серия
                <strong className="text-sm tabular-nums">
                  ×{multiplier}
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
              label="Пройдено целей"
              className="flex-1"
            />
            <span className="shrink-0 text-xs font-medium tabular-nums text-slate-500">
              {Math.min(questionIndex + 1, questions.length)} /{" "}
              {questions.length}
            </span>
          </div>
        </div>

        <div className="relative border-y border-slate-100">
          <canvas
            ref={canvasRef}
            width={900}
            height={340}
            onClick={() => inputRef.current?.focus()}
            className="block h-[340px] w-full cursor-pointer sm:h-[400px]"
            aria-label="Тир: по рельсу движется мишень с русским значением или выражением с пропуском. Введите английский ответ в консоль и нажмите Enter."
          />
        </div>

        <div className="p-4 sm:p-5">
          <div className="flex min-h-[48px] items-center">
            {feedback ? (
              <div
                role="status"
                aria-live="polite"
                className={`flex w-full animate-card-in items-start gap-2.5 rounded-xl border px-3.5 py-2.5 ${
                  feedback.kind === "hit"
                    ? "border-emerald-200 bg-emerald-50"
                    : feedback.kind === "typo"
                      ? "border-amber-200 bg-amber-50"
                      : "border-rose-200 bg-rose-50"
                }`}
              >
                <span
                  className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-white ${
                    feedback.kind === "hit"
                      ? "bg-emerald-500"
                      : feedback.kind === "typo"
                        ? "bg-amber-500"
                        : "bg-rose-500"
                  }`}
                >
                  {feedback.kind === "hit" ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : feedback.kind === "typo" ? (
                    <Lightbulb
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </span>
                <div className="min-w-0">
                  <p
                    className={`text-sm font-semibold ${
                      feedback.kind === "hit"
                        ? "text-emerald-900"
                        : feedback.kind === "typo"
                          ? "text-amber-900"
                          : "text-rose-900"
                    }`}
                  >
                    {feedback.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    {feedback.detail}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs leading-relaxed text-slate-500">
                {isMasked
                  ? "Введите пропущенное слово. Одна опечатка прощается — можно исправить её без потери жизни."
                  : isExpression
                    ? "Введите выражение на английском. Одна опечатка прощается — можно исправить её без потери жизни."
                    : "Введите перевод на английском. Одна опечатка в слове прощается — можно исправить её без потери жизни."}
              </p>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className={`mt-2 flex items-center gap-2 rounded-2xl border bg-slate-50 p-2 transition ${
              inputShake
                ? "animate-input-shake border-rose-300 bg-rose-50/40"
                : "border-slate-200 focus-within:border-indigo-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-500/10"
            }`}
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Crosshair
                className="h-5 w-5"
                strokeWidth={2}
                aria-hidden="true"
              />
            </span>

            <label htmlFor="gallery-answer" className="sr-only">
              {isMasked
                ? "Пропущенное английское слово"
                : "Ответ на английском"}
            </label>
            <input
              id="gallery-answer"
              ref={inputRef}
              type="text"
              value={answer}
              onChange={(event) => {
                setAnswer(event.target.value);
                typedRef.current = event.target.value;
                if (feedback?.kind === "typo") setFeedback(null);
              }}
              onKeyDown={(event) => {
                if (event.key === "Tab" && !event.shiftKey) {
                  event.preventDefault();
                  applyHint();
                }
              }}
              readOnly={resolving}
              autoFocus
              lang="en"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              enterKeyHint="go"
              inputMode="text"
              maxLength={80}
              placeholder={
                isMasked
                  ? "Введите пропущенное слово и нажмите Enter..."
                  : isExpression
                    ? "Введите выражение на английском и нажмите Enter..."
                    : "Введите перевод на английском и нажмите Enter..."
              }
              className={`h-10 min-w-0 flex-1 bg-transparent px-1 text-base font-medium text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none ${
                resolving ? "opacity-60" : ""
              }`}
            />

            <button
              type="button"
              onClick={() => {
                applyHint();
              }}
              disabled={!canHint}
              aria-label="Подсказка: открыть следующую букву (Tab)"
              title="Подсказка (Tab)"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium text-slate-500 transition hover:bg-white hover:text-indigo-600 disabled:opacity-40"
            >
              <CircleHelp
                className="h-4 w-4"
                aria-hidden="true"
              />
              <span className="hidden md:inline">Подсказка</span>
              <kbd className="hidden rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500 sm:inline-block">
                Tab
              </kbd>
            </button>

            <button
              type="submit"
              disabled={resolving || answer.trim().length === 0}
              aria-label="Выстрел"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 active:scale-95 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none sm:px-4"
            >
              <CornerDownLeft
                className="h-4 w-4"
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Выстрел</span>
            </button>
          </form>

          {hintCount > 0 ? (
            <div
              aria-live="polite"
              className="mt-2 flex flex-wrap items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/60 px-3 py-2"
            >
              <Lightbulb
                className="h-3.5 w-3.5 text-indigo-600"
                aria-hidden="true"
              />
              <span className="text-xs font-medium text-indigo-800">
                Подсказка:
              </span>
              <span className="font-mono text-sm tracking-[0.18em] text-indigo-700">
                {hintWord}
              </span>
            </div>
          ) : null}

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Keyboard className="h-3 w-3" aria-hidden="true" />
              Enter — выстрел
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CircleHelp className="h-3 w-3" aria-hidden="true" />
              Tab — подсказка
            </span>
            <span>
              {isExpression
                ? "Регистр не важен"
                : "Регистр не важен · синонимы через «/» принимаются"}
            </span>
          </div>
        </div>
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
    { label: "Лучшая серия", value: `×${stats.bestCombo}` },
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
            ? "Быстрая печать и точные переводы. Продолжайте тренировку."
            : "Загляните в карточки и попробуйте снова — скорость приходит с практикой."}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-5">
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
