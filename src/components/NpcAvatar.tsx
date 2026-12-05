import { Coffee, PlaneLanding, type LucideIcon } from "lucide-react";

export type NpcKind = "barista" | "officer";

interface NpcAvatarProps {
  kind: NpcKind;
  className?: string;
}

interface AvatarStyle {
  icon: LucideIcon;
  palette: string;
  label: string;
}

const STYLES: Record<NpcKind, AvatarStyle> = {
  barista: {
    icon: Coffee,
    palette: "bg-amber-50 text-amber-700 ring-amber-100",
    label: "Бариста",
  },
  officer: {
    icon: PlaneLanding,
    palette: "bg-indigo-50 text-indigo-700 ring-indigo-100",
    label: "Офицер паспортного контроля",
  },
};

/** A quiet, consistent vector avatar for an NPC. */
export function NpcAvatar({ kind, className = "h-10 w-10" }: NpcAvatarProps) {
  const style = STYLES[kind];
  const Icon = style.icon;

  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-full ring-1 ${style.palette} ${className}`.trim()}
      role="img"
      aria-label={`Портрет: ${style.label}`}
    >
      <Icon className="h-1/2 w-1/2" strokeWidth={1.8} aria-hidden="true" />
    </span>
  );
}
