import { ArrowLeft, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface PageHeaderProps {
  icon: LucideIcon;
  kicker: string;
  title: string;
  description?: string;
  onBack: () => void;
  children?: ReactNode;
}

export function PageHeader({
  icon: Icon,
  kicker,
  title,
  description,
  onBack,
  children,
}: PageHeaderProps) {
  return (
    <div className="mb-8">
      <button
        type="button"
        onClick={onBack}
        className="group mb-6 inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-slate-500 transition hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
        К обзору
      </button>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
            <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-600">
              {kicker}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {title}
            </h1>
            {description ? (
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">
                {description}
              </p>
            ) : null}
          </div>
        </div>
        {children ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2 sm:pt-1">
            {children}
          </div>
        ) : null}
      </div>
    </div>
  );
}
