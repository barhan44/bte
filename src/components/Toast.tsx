import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import type { StatusNotice } from "../types/ui";

interface ToastProps {
  notice: StatusNotice;
  onDismiss: () => void;
}

const TITLES: Record<StatusNotice["kind"], string> = {
  success: "Готово",
  error: "Не удалось",
  info: "Подсказка",
};

const STYLES: Record<StatusNotice["kind"], string> = {
  success: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  error: "bg-rose-50 text-rose-600 ring-rose-100",
  info: "bg-indigo-50 text-indigo-600 ring-indigo-100",
};

export function Toast({ notice, onDismiss }: ToastProps) {
  const Icon =
    notice.kind === "success"
      ? CheckCircle2
      : notice.kind === "error"
        ? XCircle
        : Info;

  return (
    <div className="fixed inset-x-4 bottom-4 z-50 animate-toast-in sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-96">
      <div
        role={notice.kind === "error" ? "alert" : "status"}
        aria-live="polite"
        className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-lg"
      >
        <span
          className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ring-1 ${STYLES[notice.kind]}`}
        >
          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-900">
            {TITLES[notice.kind]}
          </p>
          <p className="mt-0.5 text-sm leading-relaxed text-slate-500">
            {notice.text}
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Закрыть уведомление"
          className="-mr-1 -mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
