import type { ReactNode } from "react";
import { PixelIcon, type IconName } from "./PixelIcons";

interface ScreenHeadingProps {
  kicker: string;
  title: string;
  description: string;
  icon: IconName;
  onHome: () => void;
  children?: ReactNode;
}

export function ScreenHeading({
  kicker,
  title,
  description,
  icon,
  onHome,
  children,
}: ScreenHeadingProps) {
  return (
    <header className="screen-heading">
      <div className="screen-heading-icon" aria-hidden="true">
        <PixelIcon name={icon} size={40} />
      </div>
      <div className="screen-heading-copy">
        <span className="screen-kicker">{kicker}</span>
        <h1 className="pixel-heading">{title}</h1>
        <p>{description}</p>
      </div>
      <div className="screen-heading-actions">
        {children}
        <button type="button" className="app-button quiet-button" onClick={onHome}>
          <PixelIcon name="arrow-left" size={12} />
          Главное меню
        </button>
      </div>
    </header>
  );
}
