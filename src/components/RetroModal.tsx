import { useEffect, useId, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { PixelIcon } from "./PixelIcons";

interface RetroModalProps {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
  onClose?: () => void;
  className?: string;
  icon?: "info" | "trophy" | "floppy";
}

export function RetroModal({
  title,
  children,
  actions,
  onClose,
  className = "",
  icon = "info",
}: RetroModalProps) {
  const titleId = useId();

  useEffect(() => {
    if (!onClose) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return createPortal(
    <div
      className="retro-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div
        className={`window retro-modal ${className}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="title-bar">
          <div className="title-bar-text">
            <span className="title-with-icon">
              <PixelIcon name={icon} size={14} />
              <span id={titleId}>{title}</span>
            </span>
          </div>
          {onClose ? (
            <div className="title-bar-controls">
              <button
                type="button"
                className="close"
                aria-label="Закрыть"
                onClick={onClose}
              />
            </div>
          ) : null}
        </div>
        <div className="window-body modal-body">{children}</div>
        {actions ? <div className="modal-actions">{actions}</div> : null}
      </div>
    </div>,
    document.body,
  );
}
