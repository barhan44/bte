export type ScreenId =
  | "dashboard"
  | "flashcards"
  | "gallery"
  | "builder"
  | "dialogues";

export type LaunchMode = Exclude<ScreenId, "dashboard">;

export interface StatusNotice {
  kind: "success" | "error" | "info";
  text: string;
}
