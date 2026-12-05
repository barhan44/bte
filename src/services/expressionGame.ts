import type { WordItem } from "../types/domain";

export interface GalleryPrompt {
  /** The answer the player must type. */
  expected: string;
  /** Normalized accepted answers. */
  accepted: string[];
  /** Full English expression, spoken when the target is hit. */
  fullExpression: string;
  /** What the moving target shows. */
  targetText: string;
  /** Optional smaller line under the target text (Russian meaning). */
  targetSubtext?: string;
  instruction: string;
  masked: boolean;
}

const MASK = "____";

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "of",
  "to",
  "in",
  "on",
  "at",
  "for",
  "with",
  "from",
  "by",
  "about",
  "into",
  "as",
  "than",
  "and",
  "or",
  "but",
  "if",
  "so",
  "that",
  "this",
  "these",
  "those",
  "your",
  "my",
  "his",
  "her",
  "its",
  "our",
  "their",
  "you",
  "me",
  "him",
  "it",
  "us",
  "them",
  "i",
  "we",
  "they",
  "he",
  "she",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "has",
  "have",
  "had",
  "do",
  "does",
  "did",
  "can",
  "could",
  "will",
  "would",
  "shall",
  "should",
  "may",
  "might",
  "must",
  "not",
  "no",
  "any",
  "some",
  "all",
  "more",
  "most",
  "own",
  "just",
  "very",
  "too",
  "also",
  "only",
  "even",
  "still",
  "yet",
  "ever",
  "never",
  "there",
  "here",
  "what",
  "who",
  "when",
  "where",
  "why",
  "how",
  "them",
  "myself",
  "yourself",
  "himself",
  "herself",
  "itself",
  "ourselves",
  "themselves",
]);

export function normalizeAnswer(value: string): string {
  return value
    .normalize("NFC")
    .toLocaleLowerCase("en-GB")
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function splitWordAlternatives(value: string): string[] {
  return value
    .split(/[\/,;|]/)
    .map((answer) => answer.trim())
    .filter(Boolean);
}

function splitExpressionAlternatives(value: string): string[] {
  return value
    .split(/[\/;|]/)
    .map((answer) => answer.trim())
    .filter(Boolean);
}

function normalizedAnswers(answers: string[]): string[] {
  const unique = answers.map(normalizeAnswer).filter(Boolean);
  return unique.length > 0 ? Array.from(new Set(unique)) : [""];
}

interface ExpressionToken {
  text: string;
  lower: string;
  index: number;
}

function tokenizeExpression(value: string): ExpressionToken[] {
  const tokens: ExpressionToken[] = [];
  for (const match of value.matchAll(/[A-Za-z]+(?:'[A-Za-z]+)?/g)) {
    const text = match[0];
    tokens.push({
      text,
      lower: normalizeAnswer(text),
      index: match.index ?? 0,
    });
  }
  return tokens;
}

function isMaskable(token: ExpressionToken): boolean {
  return token.text.length > 1 && !STOP_WORDS.has(token.lower);
}

function pickMissingToken(
  tokens: ExpressionToken[],
): ExpressionToken | null {
  for (let index = tokens.length - 1; index >= 0; index -= 1) {
    const token = tokens[index];
    if (token && isMaskable(token)) return token;
  }
  return tokens[tokens.length - 1] ?? null;
}

function buildWordPrompt(word: WordItem): GalleryPrompt {
  const primary = splitWordAlternatives(word.en)[0] ?? word.en.trim();
  return {
    expected: primary,
    accepted: normalizedAnswers(splitWordAlternatives(word.en)),
    fullExpression: primary,
    targetText: word.ru,
    instruction: "Введите английский перевод в консоль и нажмите Enter.",
    masked: false,
  };
}

function buildExpressionPrompt(
  word: WordItem,
  isShort: boolean,
): GalleryPrompt {
  const alternatives = splitExpressionAlternatives(word.en);
  const primary = alternatives[0] ?? word.en.trim();
  const fullExpression = primary;

  if (isShort) {
    return {
      expected: primary,
      accepted: normalizedAnswers(alternatives),
      fullExpression,
      targetText: word.ru,
      instruction:
        "Введите выражение целиком в консоль и нажмите Enter.",
      masked: false,
    };
  }

  const tokens = tokenizeExpression(primary);
  const missing = pickMissingToken(tokens);

  if (!missing) {
    return {
      expected: primary,
      accepted: normalizedAnswers([primary]),
      fullExpression,
      targetText: word.ru,
      instruction:
        "Введите выражение целиком в консоль и нажмите Enter.",
      masked: false,
    };
  }

  const targetText =
    primary.slice(0, missing.index) +
    MASK +
    primary.slice(missing.index + missing.text.length);

  const accepted = normalizedAnswers([missing.text, primary]);

  return {
    expected: missing.text,
    accepted,
    fullExpression,
    targetText,
    targetSubtext: word.ru,
    instruction:
      "Введите пропущенное слово, чтобы выстрелить. На попадании прозвучит всё выражение.",
    masked: true,
  };
}

export function buildGalleryPrompt(word: WordItem): GalleryPrompt {
  if (!word.category) return buildWordPrompt(word);

  const tokenCount =
    word.en.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g)?.length ?? 0;
  return buildExpressionPrompt(word, tokenCount <= 2);
}

export function countAnswerLetters(value: string): number {
  return (value.match(/[A-Za-z]/g) ?? []).length;
}
