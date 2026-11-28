import { useEffect, useRef, useState, type ReactNode } from "react";
import { PixelIcon, type IconName } from "./PixelIcons";
import type { ScreenId } from "../types/ui";

interface MenuBarProps {
  onNavigate: (screen: ScreenId) => void;
  onExport: () => void;
  onImport: () => void;
  onShowAbout: () => void;
}

interface MenuItem {
  id: string;
  label: string;
  icon?: IconName;
  onSelect: () => void;
  separatorBefore?: boolean;
}

interface MenuDefinition {
  id: string;
  label: string;
  items: MenuItem[];
}

export function MenuBar({
  onNavigate,
  onExport,
  onImport,
  onShowAbout,
}: MenuBarProps) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenu) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (!barRef.current?.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenMenu(null);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenu]);

  const menus: MenuDefinition[] = [
    {
      id: "file",
      label: "Файл",
      items: [
        {
          id: "export",
          label: "Экспорт сохранения…",
          icon: "download",
          onSelect: onExport,
        },
        {
          id: "import",
          label: "Импорт сохранения…",
          icon: "upload",
          onSelect: onImport,
        },
        {
          id: "home-from-file",
          label: "Главное меню",
          icon: "book",
          onSelect: () => onNavigate("dashboard"),
          separatorBefore: true,
        },
      ],
    },
    {
      id: "game",
      label: "Игра",
      items: [
        {
          id: "cards",
          label: "Карточки — подготовка",
          icon: "flashcards",
          onSelect: () => onNavigate("flashcards"),
        },
        {
          id: "gallery",
          label: "Тир",
          icon: "gallery",
          onSelect: () => onNavigate("gallery"),
        },
        {
          id: "builder",
          label: "Конструктор фраз",
          icon: "builder",
          onSelect: () => onNavigate("builder"),
        },
        {
          id: "dialogues",
          label: "Ролевые диалоги",
          icon: "dialogue",
          onSelect: () => onNavigate("dialogues"),
        },
      ],
    },
    {
      id: "help",
      label: "Справка",
      items: [
        {
          id: "about",
          label: "О программе…",
          icon: "info",
          onSelect: onShowAbout,
        },
      ],
    },
  ];

  const choose = (item: MenuItem) => {
    setOpenMenu(null);
    item.onSelect();
  };

  return (
    <div className="menu-bar" ref={barRef}>
      {menus.map((menu) => (
        <div className="menu-root" key={menu.id}>
          <button
            type="button"
            className={`menu-trigger ${openMenu === menu.id ? "open" : ""}`}
            aria-haspopup="menu"
            aria-expanded={openMenu === menu.id}
            onClick={() =>
              setOpenMenu((current) => (current === menu.id ? null : menu.id))
            }
            onMouseEnter={() => {
              if (openMenu) setOpenMenu(menu.id);
            }}
          >
            {menu.label}
          </button>
          {openMenu === menu.id ? (
            <div className="menu-popup" role="menu" aria-label={menu.label}>
              {menu.items.map((item) => (
                <MenuButton key={item.id} item={item} onSelect={choose}>
                  {item.icon ? (
                    <PixelIcon name={item.icon} size={16} />
                  ) : (
                    <span className="menu-icon-spacer" />
                  )}
                  <span>{item.label}</span>
                </MenuButton>
              ))}
            </div>
          ) : null}
        </div>
      ))}
      <div className="menu-bar-hint" aria-hidden="true">
        <span className="menu-bar-rule" />
        <span>Bridge to English ’98</span>
      </div>
    </div>
  );
}

function MenuButton({
  item,
  onSelect,
  children,
}: {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
  children: ReactNode;
}) {
  return (
    <>
      {item.separatorBefore ? <div className="menu-separator" /> : null}
      <button
        type="button"
        className="menu-item"
        role="menuitem"
        onClick={() => onSelect(item)}
      >
        {children}
      </button>
    </>
  );
}
