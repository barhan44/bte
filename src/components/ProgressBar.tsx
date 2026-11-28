interface ProgressBarProps {
  value: number;
  label: string;
  className?: string;
  segmented?: boolean;
}

export function ProgressBar({
  value,
  label,
  className = "",
  segmented = false,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <span
      className={`progress-indicator ${segmented ? "segmented" : ""} ${className}`.trim()}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
    >
      <span
        className="progress-indicator-bar"
        style={{ width: `${clamped}%` }}
      />
    </span>
  );
}
