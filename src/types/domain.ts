export interface WordItem {
  id: number;
  en: string;
  transcription: string;
  ru: string;
  exampleEn: string;
  exampleRu: string;
  level: number;
}

export interface WordProgress {
  wordId: number;
  correctCount: number;
  wrongCount: number;
  /** 0–100 */
  mastery: number;
  /** Unix timestamp in milliseconds */
  lastReviewed: number;
}

export interface DialogueNode {
  id: string;
  speakerName: string;
  npcTextEn: string;
  npcTextRuHint: string;
  expectedPatterns: string[];
  nextNodeId: string | null;
  fallbackHint: string;
}

export interface DialogueScenario {
  id: string;
  title: string;
  description: string;
  startNodeId: string;
  nodes: Record<string, DialogueNode>;
}
