type AudioContextConstructor = new (
  contextOptions?: AudioContextOptions,
) => AudioContext;

let audioContext: AudioContext | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
let speechTimer: number | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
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

function tone(
  context: AudioContext,
  options: {
    frequency: number;
    endFrequency?: number;
    duration: number;
    type?: OscillatorType;
    volume?: number;
    delay?: number;
  },
): void {
  const {
    frequency,
    endFrequency = frequency,
    duration,
    type = "square",
    volume = 0.06,
    delay = 0,
  } = options;
  const start = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  oscillator.frequency.exponentialRampToValueAtTime(
    Math.max(20, endFrequency),
    start + duration,
  );
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function noise(
  context: AudioContext,
  options: {
    duration: number;
    volume?: number;
    lowpass?: number;
    highpass?: number;
    delay?: number;
  },
): void {
  const {
    duration,
    volume = 0.08,
    lowpass = 5000,
    highpass = 200,
    delay = 0,
  } = options;
  const start = context.currentTime + delay;
  const frameCount = Math.max(1, Math.floor(context.sampleRate * duration));
  const buffer = context.createBuffer(1, frameCount, context.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let index = 0; index < frameCount; index += 1) {
    channel[index] = Math.random() * 2 - 1;
  }

  const source = context.createBufferSource();
  source.buffer = buffer;
  const low = context.createBiquadFilter();
  low.type = "lowpass";
  low.frequency.value = lowpass;
  const high = context.createBiquadFilter();
  high.type = "highpass";
  high.frequency.value = highpass;
  const gain = context.createGain();
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  source.connect(high).connect(low).connect(gain).connect(context.destination);
  source.start(start);
  source.stop(start + duration);
}

/** A short, bright laser "pew" for every trigger pull. */
export function playShoot(): void {
  const context = getContext();
  if (!context) return;
  noise(context, { duration: 0.045, volume: 0.045, highpass: 1400 });
  tone(context, {
    frequency: 880,
    endFrequency: 130,
    duration: 0.075,
    type: "square",
    volume: 0.045,
  });
}

/** A crunchy 8-bit explosion for a correct hit. */
export function playHit(): void {
  const context = getContext();
  if (!context) return;
  noise(context, { duration: 0.24, volume: 0.14, lowpass: 1600 });
  noise(context, { duration: 0.14, volume: 0.08, lowpass: 800, delay: 0.04 });
  tone(context, {
    frequency: 150,
    endFrequency: 42,
    duration: 0.25,
    type: "triangle",
    volume: 0.11,
  });
  tone(context, {
    frequency: 1046,
    endFrequency: 523,
    duration: 0.09,
    type: "square",
    volume: 0.035,
  });
}

/** A low descending bleep for a miss. */
export function playMiss(): void {
  const context = getContext();
  if (!context) return;
  tone(context, {
    frequency: 220,
    endFrequency: 82,
    duration: 0.32,
    type: "sawtooth",
    volume: 0.06,
  });
  tone(context, {
    frequency: 130,
    endFrequency: 65,
    duration: 0.28,
    type: "square",
    volume: 0.035,
    delay: 0.08,
  });
}

/** A tiny fanfare for a completed round. */
export function playWin(): void {
  const context = getContext();
  if (!context) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((frequency, index) => {
    tone(context, {
      frequency,
      duration: index === notes.length - 1 ? 0.32 : 0.12,
      type: "square",
      volume: 0.055,
      delay: index * 0.11,
    });
  });
  tone(context, {
    frequency: 1567.98,
    duration: 0.3,
    type: "triangle",
    volume: 0.035,
    delay: 0.39,
  });
}

/** A soft UI click for navigation and other interface actions. */
export function playClick(): void {
  const context = getContext();
  if (!context) return;
  tone(context, {
    frequency: 1050,
    endFrequency: 760,
    duration: 0.035,
    type: "square",
    volume: 0.025,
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
