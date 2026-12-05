import { Volume2 } from "lucide-react";
import { speakText } from "../services/soundService";

interface AudioButtonProps {
  text: string;
  label?: string;
  variant?: "solid" | "soft" | "ghost";
  size?: "sm" | "md" | "lg";
  withLabel?: boolean;
  className?: string;
}

const VARIANTS: Record<NonNullable<AudioButtonProps["variant"]>, string> = {
  solid: "bg-indigo-600 text-white shadow-sm hover:bg-indigo-700",
  soft: "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100 hover:bg-indigo-100",
  ghost: "text-slate-400 hover:bg-slate-100 hover:text-indigo-600",
};

const SIZES: Record<NonNullable<AudioButtonProps["size"]>, string> = {
  sm: "h-8 min-w-8",
  md: "h-10 min-w-10",
  lg: "h-12 min-w-12",
};

const ICON_SIZES: Record<NonNullable<AudioButtonProps["size"]>, string> = {
  sm: "h-4 w-4",
  md: "h-[18px] w-[18px]",
  lg: "h-5 w-5",
};

export function AudioButton({
  text,
  label,
  variant = "soft",
  size = "md",
  withLabel = false,
  className = "",
}: AudioButtonProps) {
  return (
    <button
      type="button"
      onClick={() => speakText(text)}
      aria-label={label ?? `Прослушать: ${text}`}
      title="Прослушать"
      className={`${withLabel ? "px-4" : ""} inline-flex shrink-0 items-center justify-center gap-2 rounded-full transition active:scale-95 ${SIZES[size]} ${VARIANTS[variant]} ${className}`.trim()}
    >
      <Volume2 className={ICON_SIZES[size]} strokeWidth={2} aria-hidden="true" />
      {withLabel ? <span className="text-sm font-medium">Слушать</span> : null}
    </button>
  );
}
