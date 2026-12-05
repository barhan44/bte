interface ProgressBarProps {
  value: number;
  label: string;
  className?: string;
  tone?: "indigo" | "emerald" | "rose";
  size?: "sm" | "md";
}

const TONES: Record<NonNullable<ProgressBarProps["tone"]>, string> = {
  indigo: "bg-indigo-600",
  emerald: "bg-emerald-500",
  rose: "bg-rose-500",
};

export function ProgressBar({
  value,
  label,
  className = "",
  tone = "indigo",
  size = "md",
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));

  return (
    <div
      className={`${size === "md" ? "h-2" : "h-1.5"} overflow-hidden rounded-full bg-slate-100 ${className}`.trim()}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-500 ease-out ${TONES[tone]}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
