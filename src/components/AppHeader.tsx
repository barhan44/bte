import {
  BookMarked,
  BookOpen,
  CircleHelp,
  Download,
  GraduationCap,
  LayoutGrid,
  Languages,
  MessageCircle,
  PenLine,
  Target,
  Upload,
  Volume2,
  VolumeX,
  type LucideIcon,
} from "lucide-react";
import type { ScreenId } from "../types/ui";

interface AppHeaderProps {
  screen: ScreenId;
  allMastered: number;
  totalItems: number;
  muted: boolean;
  onNavigate: (screen: ScreenId) => void;
  onToggleMute: () => void;
  onExport: () => void;
  onRequestImport: () => void;
  onShowAbout: () => void;
}

interface NavItem {
  id: ScreenId;
  label: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Обзор", icon: LayoutGrid },
  { id: "grammar", label: "Грамматика", icon: BookMarked },
  { id: "flashcards", label: "Карточки", icon: BookOpen },
  { id: "gallery", label: "Тир", icon: Target },
  { id: "builder", label: "Фразы", icon: PenLine },
  { id: "dialogues", label: "Диалоги", icon: MessageCircle },
];

const ICON_BUTTON =
  "inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900";

export function AppHeader({
  screen,
  allMastered,
  totalItems,
  muted,
  onNavigate,
  onToggleMute,
  onExport,
  onRequestImport,
  onShowAbout,
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate("dashboard")}
          aria-label="Bridge to English — на главный экран"
          className="flex min-w-0 items-center gap-2.5 rounded-xl py-1 pr-2 transition hover:opacity-80"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <Languages className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="hidden text-[15px] font-semibold tracking-tight text-slate-900 sm:block">
            Bridge to English
          </span>
        </button>

        <nav
          aria-label="Разделы"
          className="hidden flex-1 items-center justify-center xl:flex"
        >
          <div className="flex items-center gap-0.5 rounded-xl bg-slate-100/80 p-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (!active) onNavigate(item.id);
                  }}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium transition ${
                    active
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>

        <div className="ml-auto flex items-center gap-0.5 xl:ml-0">
          <span
            className="mr-1 inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700"
            title="Освоено в активном курсе"
          >
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Освоено</span>
            <span className="tabular-nums">
              {allMastered}/{totalItems}
            </span>
          </span>

          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={muted}
            aria-label={muted ? "Включить звук" : "Выключить звук"}
            title={muted ? "Включить звук" : "Выключить звук"}
            className={ICON_BUTTON}
          >
            {muted ? (
              <VolumeX className="h-[18px] w-[18px]" aria-hidden="true" />
            ) : (
              <Volume2 className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={onExport}
            aria-label="Экспорт сохранения"
            title="Экспорт сохранения"
            className={ICON_BUTTON}
          >
            <Download className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onRequestImport}
            aria-label="Импорт сохранения"
            title="Импорт сохранения"
            className={ICON_BUTTON}
          >
            <Upload className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onShowAbout}
            aria-label="О программе"
            title="О программе"
            className={`${ICON_BUTTON} hidden sm:inline-flex`}
          >
            <CircleHelp className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        </div>
      </div>

      <nav
        aria-label="Разделы"
        className="no-scrollbar mx-auto flex max-w-7xl gap-1 overflow-x-auto px-3 pb-2 xl:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = screen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (!active) onNavigate(item.id);
              }}
              aria-current={active ? "page" : undefined}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                active
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
