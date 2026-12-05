export type ScreenId =
  | "dashboard"
  | "flashcards"
  | "gallery"
  | "builder"
  | "dialogues"
  | "grammar";

export type LaunchMode =
  | "flashcards"
  | "gallery"
  | "builder"
  | "dialogues";

export interface StatusNotice {
  kind: "success" | "error" | "info";
  text: string;
}
