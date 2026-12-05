import type { ExpressionCategory } from "../types/domain";

const CATEGORY_STYLES: Record<
  ExpressionCategory,
  { label: string; className: string }
> = {
  phrasal: {
    label: "Фразовый глагол",
    className: "border-indigo-100 bg-indigo-50 text-indigo-700",
  },
  idiom: {
    label: "Идиома",
    className: "border-amber-100 bg-amber-50 text-amber-700",
  },
  collocation: {
    label: "Устойчивая фраза",
    className: "border-emerald-100 bg-emerald-50 text-emerald-700",
  },
  slang: {
    label: "Сленг",
    className: "border-rose-100 bg-rose-50 text-rose-700",
  },
};

interface ExpressionCategoryBadgeProps {
  category: ExpressionCategory;
  className?: string;
}

export function ExpressionCategoryBadge({
  category,
  className = "",
}: ExpressionCategoryBadgeProps) {
  const config = CATEGORY_STYLES[category];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${config.className} ${className}`}
    >
      {config.label}
    </span>
  );
}
