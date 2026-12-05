type AudioContextConstructor = new (
  contextOptions?: AudioContextOptions,
) => AudioContext;

const MUTED_STORAGE_KEY = "myenglishisbed:audio:v1";
const LEGACY_MUTED_STORAGE_KEY = "bridge-to-english:audio:v1";

let audioContext: AudioContext | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
let speechTimer: number | null = null;
let muted = readMutedSetting();

function readMutedSetting(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const current = window.localStorage.getItem(MUTED_STORAGE_KEY);
    if (current !== null) return current === "muted";

    const legacy = window.localStorage.getItem(
      LEGACY_MUTED_STORAGE_KEY,
    );
    if (legacy === null) return false;

    try {
      window.localStorage.setItem(MUTED_STORAGE_KEY, legacy);
    } catch {
      // Migration is best-effort; the legacy value still applies.
    }
    return legacy === "muted";
  } catch {
    return false;
  }
}

export function isMuted(): boolean {
  return muted;
}

/**
 * Mute or unmute every synthesized sound and any spoken sentence. The choice
 * is remembered across visits so the interface stays predictable.
 */
export function setMuted(value: boolean): void {
  muted = value;
  try {
    window.localStorage.setItem(
      MUTED_STORAGE_KEY,
      value ? "muted" : "unmuted",
    );
  } catch {
    // Private browsing can reject storage writes; mute still works this session.
  }

  if (value) {
    stopSpeaking();
    if (audioContext?.state === "running") {
      void audioContext.suspend();
    }
  }
}

function getContext(): AudioContext | null {
  if (typeof window === "undefined" || muted) return null;
  try {
    if (!audioContext) {
      const ContextClass =
        window.AudioContext ??
        (
          window as typeof window & {
            webkitAudioContext?: AudioContextConstructor;
          }
        ).webkitAudioContext;
      if (!ContextClass) return null;
      audioContext = new ContextClass();
    }
    if (audioContext.state === "suspended") {
      void audioContext.resume();
    }
    return audioContext;
  } catch {
    return null;
  }
}

interface ToneOptions {
  frequency: number;
  endFrequency?: number;
  duration: number;
  type?: OscillatorType;
  volume?: number;
  delay?: number;
  attack?: number;
}

/** A single soft oscillator with a quick exponential decay. */
function tone(
  context: AudioContext,
  {
    frequency,
    endFrequency = frequency,
    duration,
    type = "sine",
    volume = 0.04,
    delay = 0,
    attack = 0.008,
  }: ToneOptions,
): void {
  const start = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (endFrequency !== frequency) {
    oscillator.frequency.exponentialRampToValueAtTime(
      Math.max(20, endFrequency),
      start + duration,
    );
  }

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(
    volume,
    start + Math.min(attack, duration * 0.3),
  );
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.04);
}

/** A rounded marimba-like note: sine fundamental plus quiet harmonics. */
function marimba(
  context: AudioContext,
  frequency: number,
  delay: number,
  volume: number,
  duration = 0.4,
): void {
  tone(context, {
    frequency,
    delay,
    duration,
    volume,
    type: "sine",
    attack: 0.004,
  });
  tone(context, {
    frequency: frequency * 2,
    delay,
    duration: duration * 0.55,
    volume: volume * 0.16,
    type: "sine",
    attack: 0.003,
  });
  tone(context, {
    frequency: frequency * 3,
    delay,
    duration: duration * 0.3,
    volume: volume * 0.05,
    type: "sine",
    attack: 0.002,
  });
}

/** A quiet tactile tick for a pointer press. */
export function playShoot(): void {
  const context = getContext();
  if (!context) return;
  tone(context, {
    frequency: 720,
    endFrequency: 640,
    duration: 0.055,
    volume: 0.02,
    type: "sine",
  });
}

/** Two gentle marimba notes for a correct hit. */
export function playHit(): void {
  const context = getContext();
  if (!context) return;
  marimba(context, 783.99, 0, 0.055, 0.3);
  marimba(context, 1046.5, 0.075, 0.045, 0.42);
  tone(context, {
    frequency: 196,
    duration: 0.18,
    volume: 0.02,
    type: "sine",
    attack: 0.006,
  });
}

/** A soft, low thud for a miss. Never a harsh buzz. */
export function playMiss(): void {
  const context = getContext();
  if (!context) return;
  tone(context, {
    frequency: 165,
    endFrequency: 92,
    duration: 0.22,
    volume: 0.055,
    type: "sine",
    attack: 0.006,
  });
  tone(context, {
    frequency: 82,
    duration: 0.26,
    volume: 0.03,
    type: "sine",
    delay: 0.02,
    attack: 0.01,
  });
}

/** A warm major chord to close a session. */
export function playWin(): void {
  const context = getContext();
  if (!context) return;
  const chord = [261.63, 329.63, 392.0, 523.25];
  chord.forEach((frequency, index) => {
    tone(context, {
      frequency,
      duration: 1.5 + index * 0.12,
      volume: 0.028,
      type: "sine",
      delay: index * 0.07,
      attack: 0.02,
    });
  });
  tone(context, {
    frequency: 130.81,
    duration: 1.7,
    volume: 0.022,
    type: "sine",
    attack: 0.02,
  });
  tone(context, {
    frequency: 1046.5,
    duration: 0.9,
    volume: 0.014,
    type: "sine",
    delay: 0.38,
    attack: 0.01,
  });
}

/** A soft UI click for navigation and other interface actions. */
export function playClick(): void {
  const context = getContext();
  if (!context) return;
  tone(context, {
    frequency: 640,
    endFrequency: 580,
    duration: 0.055,
    volume: 0.02,
    type: "sine",
    attack: 0.004,
  });
}

function refreshVoices(): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  cachedVoices = window.speechSynthesis.getVoices();
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  refreshVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", refreshVoices);
}

/**
 * Speak using a British English voice. macOS "Daniel" is preferred, then any
 * en-GB voice, then the first English voice available.
 */
export function speakText(text: string): void {
  if (
    muted ||
    typeof window === "undefined" ||
    !("speechSynthesis" in window) ||
    !text.trim()
  ) {
    return;
  }

  const synth = window.speechSynthesis;
  synth.cancel();
  if (speechTimer !== null) {
    window.clearTimeout(speechTimer);
    speechTimer = null;
  }

  if (cachedVoices.length === 0) refreshVoices();

  const britishDaniel =
    cachedVoices.find(
      (voice) =>
        /^daniel($|[\s(])/i.test(voice.name) &&
        voice.lang.toLowerCase().startsWith("en"),
    ) ??
    cachedVoices.find(
      (voice) =>
        voice.name.toLowerCase().includes("daniel") &&
        voice.lang.toLowerCase().startsWith("en"),
    );
  const britishVoice = cachedVoices.find((voice) =>
    voice.lang.toLowerCase().startsWith("en-gb"),
  );
  const anyEnglish = cachedVoices.find((voice) =>
    voice.lang.toLowerCase().startsWith("en"),
  );

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-GB";
  utterance.rate = 0.9;
  utterance.pitch = 1;
  const voice = britishDaniel ?? britishVoice ?? anyEnglish;
  if (voice) utterance.voice = voice;

  // Chrome/Safari occasionally require the queue to settle after cancel().
  speechTimer = window.setTimeout(() => {
    speechTimer = null;
    synth.speak(utterance);
  }, 40);
}

export function stopSpeaking(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    if (speechTimer !== null) {
      window.clearTimeout(speechTimer);
      speechTimer = null;
    }
    window.speechSynthesis.cancel();
  }
}

export function isSpeechAvailable(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}
