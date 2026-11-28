import type { ReactNode, SVGProps } from "react";

export type IconName =
  | "flashcards"
  | "gallery"
  | "builder"
  | "dialogue"
  | "speaker"
  | "floppy"
  | "download"
  | "upload"
  | "info"
  | "arrow-left"
  | "arrow-right"
  | "check"
  | "cross"
  | "star"
  | "heart"
  | "heart-empty"
  | "trophy"
  | "refresh"
  | "eye"
  | "eye-off"
  | "send"
  | "book"
  | "target"
  | "coffee"
  | "plane"
  | "medal"
  | "keyboard";

const INK = "#0a0a0a";

const ICONS: Record<IconName, ReactNode> = {
  flashcards: (
    <>
      <rect x="6" y="1" width="9" height="10" fill={INK} />
      <rect x="7" y="2" width="7" height="8" fill="#ffff7f" />
      <rect x="8" y="4" width="5" height="1" fill="#808000" />
      <rect x="8" y="6" width="4" height="1" fill="#808000" />
      <rect x="1" y="4" width="10" height="11" fill={INK} />
      <rect x="2" y="5" width="8" height="9" fill="#ffffff" />
      <rect x="2" y="5" width="8" height="2" fill="#000080" />
      <rect x="3" y="9" width="6" height="1" fill="#0a0a0a" />
      <rect x="3" y="11" width="5" height="1" fill="#808080" />
    </>
  ),
  gallery: (
    <>
      <rect x="3" y="2" width="10" height="1" fill={INK} />
      <rect x="2" y="3" width="12" height="10" fill={INK} />
      <rect x="3" y="13" width="10" height="1" fill={INK} />
      <rect x="3" y="3" width="10" height="10" fill="#b00000" />
      <rect x="5" y="5" width="6" height="6" fill="#f7e8cf" />
      <rect x="7" y="7" width="2" height="2" fill="#b00000" />
      <rect x="7" y="1" width="2" height="2" fill="#ffff00" />
      <rect x="1" y="7" width="2" height="2" fill="#ffff00" />
      <rect x="13" y="7" width="2" height="2" fill="#ffff00" />
      <rect x="7" y="15" width="2" height="1" fill="#ffff00" />
    </>
  ),
  builder: (
    <>
      <rect x="1" y="2" width="6" height="5" fill={INK} />
      <rect x="2" y="3" width="4" height="3" fill="#ffffff" />
      <rect x="3" y="4" width="2" height="1" fill="#000080" />
      <rect x="8" y="2" width="7" height="5" fill={INK} />
      <rect x="9" y="3" width="5" height="3" fill="#ffff7f" />
      <rect x="1" y="9" width="6" height="5" fill={INK} />
      <rect x="2" y="10" width="4" height="3" fill="#86d9e8" />
      <rect x="5" y="9" width="10" height="5" fill={INK} />
      <rect x="6" y="10" width="8" height="3" fill="#ffffff" />
      <rect x="7" y="11" width="3" height="1" fill="#000080" />
      <rect x="11" y="11" width="2" height="1" fill="#b00000" />
    </>
  ),
  dialogue: (
    <>
      <rect x="1" y="2" width="11" height="8" fill={INK} />
      <rect x="2" y="3" width="9" height="6" fill="#ffffff" />
      <rect x="3" y="10" width="3" height="2" fill={INK} />
      <rect x="4" y="10" width="1" height="1" fill="#ffffff" />
      <rect x="4" y="5" width="1" height="1" fill="#000080" />
      <rect x="6" y="5" width="1" height="1" fill="#000080" />
      <rect x="8" y="5" width="1" height="1" fill="#000080" />
      <rect x="6" y="8" width="10" height="7" fill={INK} />
      <rect x="7" y="9" width="8" height="5" fill="#ffff7f" />
      <rect x="12" y="13" width="3" height="2" fill={INK} />
      <rect x="12" y="13" width="2" height="1" fill="#ffff7f" />
      <rect x="8" y="11" width="5" height="1" fill="#808000" />
    </>
  ),
  speaker: (
    <>
      <rect x="1" y="6" width="4" height="5" fill={INK} />
      <rect x="2" y="7" width="2" height="3" fill="#ffff7f" />
      <rect x="5" y="4" width="2" height="9" fill={INK} />
      <rect x="7" y="2" width="2" height="12" fill={INK} />
      <rect x="6" y="5" width="1" height="7" fill="#808080" />
      <rect x="10" y="5" width="1" height="7" fill="#000080" />
      <rect x="11" y="3" width="1" height="11" fill="#000080" />
      <rect x="13" y="1" width="1" height="2" fill="#000080" />
      <rect x="13" y="13" width="1" height="2" fill="#000080" />
      <rect x="13" y="6" width="1" height="4" fill="#000080" />
    </>
  ),
  floppy: (
    <>
      <rect x="1" y="1" width="14" height="14" fill={INK} />
      <rect x="2" y="2" width="12" height="12" fill="#000080" />
      <rect x="4" y="2" width="8" height="5" fill="#dfdfdf" />
      <rect x="9" y="3" width="2" height="3" fill="#000080" />
      <rect x="3" y="9" width="10" height="5" fill="#ffffff" />
      <rect x="4" y="10" width="8" height="1" fill="#808080" />
      <rect x="4" y="12" width="5" height="1" fill="#c0c0c0" />
    </>
  ),
  download: (
    <>
      <rect x="1" y="1" width="10" height="10" fill={INK} />
      <rect x="2" y="2" width="8" height="8" fill="#000080" />
      <rect x="4" y="2" width="5" height="3" fill="#dfdfdf" />
      <rect x="3" y="7" width="6" height="2" fill="#ffffff" />
      <rect x="8" y="7" width="6" height="2" fill={INK} />
      <rect x="10" y="9" width="2" height="2" fill={INK} />
      <rect x="9" y="11" width="4" height="2" fill="#008000" />
      <rect x="10" y="13" width="2" height="1" fill="#008000" />
    </>
  ),
  upload: (
    <>
      <rect x="1" y="1" width="10" height="10" fill={INK} />
      <rect x="2" y="2" width="8" height="8" fill="#000080" />
      <rect x="4" y="2" width="5" height="3" fill="#dfdfdf" />
      <rect x="3" y="7" width="6" height="2" fill="#ffffff" />
      <rect x="10" y="9" width="2" height="2" fill="#008000" />
      <rect x="9" y="11" width="4" height="2" fill="#008000" />
      <rect x="8" y="13" width="6" height="2" fill={INK} />
      <rect x="10" y="2" width="2" height="5" fill="#008000" />
      <rect x="9" y="4" width="4" height="2" fill="#008000" />
    </>
  ),
  info: (
    <>
      <circle cx="8" cy="8" r="7" fill={INK} />
      <circle cx="8" cy="8" r="6" fill="#000080" />
      <rect x="7" y="3" width="2" height="2" fill="#ffffff" />
      <rect x="7" y="6" width="2" height="7" fill="#ffffff" />
    </>
  ),
  "arrow-left": (
    <>
      <rect x="1" y="7" width="2" height="2" fill={INK} />
      <rect x="3" y="5" width="2" height="6" fill={INK} />
      <rect x="5" y="6" width="2" height="4" fill={INK} />
      <rect x="7" y="7" width="8" height="2" fill={INK} />
    </>
  ),
  "arrow-right": (
    <>
      <rect x="1" y="7" width="8" height="2" fill={INK} />
      <rect x="9" y="5" width="2" height="6" fill={INK} />
      <rect x="11" y="6" width="2" height="4" fill={INK} />
      <rect x="13" y="7" width="2" height="2" fill={INK} />
    </>
  ),
  check: (
    <>
      <rect x="1" y="8" width="2" height="3" fill="#006000" />
      <rect x="3" y="10" width="2" height="3" fill="#006000" />
      <rect x="5" y="8" width="2" height="3" fill="#008000" />
      <rect x="7" y="6" width="2" height="3" fill="#008000" />
      <rect x="9" y="4" width="2" height="3" fill="#00a000" />
      <rect x="11" y="2" width="4" height="3" fill="#00c000" />
      <rect x="12" y="1" width="2" height="2" fill="#00e000" />
    </>
  ),
  cross: (
    <>
      <rect x="2" y="2" width="3" height="3" fill="#a00000" />
      <rect x="11" y="2" width="3" height="3" fill="#a00000" />
      <rect x="4" y="4" width="3" height="3" fill="#d00000" />
      <rect x="9" y="4" width="3" height="3" fill="#d00000" />
      <rect x="6" y="6" width="4" height="4" fill="#ff0000" />
      <rect x="4" y="9" width="3" height="3" fill="#d00000" />
      <rect x="9" y="9" width="3" height="3" fill="#d00000" />
      <rect x="2" y="11" width="3" height="3" fill="#a00000" />
      <rect x="11" y="11" width="3" height="3" fill="#a00000" />
    </>
  ),
  star: (
    <>
      <path
        d="M7 1h2v3h1v1h3v1h2v2h-3v1h-1v2h1v2h-1v1h-2v-2H8v-1H7v1H6v2H4v-1H3v-2h1V9H3V8H1V7h1V6h2V5h1V4h1V3h1V1z"
        fill="#f0c000"
      />
      <path
        d="M7 2h1v3h1v1h3v1h2v1h-3v1h-1v3h1v1h-1v-1H9v-1H8v1H7v1H6v-1H5v-1h1V8H4V7H2V6h2V5h2V4h1V2z"
        fill="#ffff7f"
      />
      <rect x="7" y="2" width="2" height="2" fill="#fffbc0" />
    </>
  ),
  heart: (
    <>
      <rect x="2" y="3" width="5" height="2" fill="#5a0000" />
      <rect x="9" y="3" width="5" height="2" fill="#5a0000" />
      <rect x="1" y="5" width="14" height="4" fill="#b00000" />
      <rect x="2" y="9" width="12" height="2" fill="#b00000" />
      <rect x="4" y="11" width="8" height="2" fill="#b00000" />
      <rect x="6" y="13" width="4" height="1" fill="#b00000" />
      <rect x="3" y="5" width="4" height="2" fill="#ff6060" />
      <rect x="10" y="4" width="2" height="2" fill="#ff6060" />
    </>
  ),
  "heart-empty": (
    <>
      <rect x="2" y="3" width="5" height="2" fill="#606060" />
      <rect x="9" y="3" width="5" height="2" fill="#606060" />
      <rect x="1" y="5" width="14" height="4" fill="#909090" />
      <rect x="2" y="9" width="12" height="2" fill="#909090" />
      <rect x="4" y="11" width="8" height="2" fill="#909090" />
      <rect x="6" y="13" width="4" height="1" fill="#909090" />
      <rect x="4" y="6" width="8" height="4" fill="#c0c0c0" />
      <rect x="5" y="9" width="6" height="2" fill="#c0c0c0" />
    </>
  ),
  trophy: (
    <>
      <rect x="3" y="1" width="10" height="2" fill={INK} />
      <rect x="4" y="3" width="8" height="5" fill="#c89000" />
      <rect x="5" y="3" width="6" height="4" fill="#ffff00" />
      <rect x="5" y="4" width="2" height="2" fill="#fffbc0" />
      <rect x="2" y="3" width="2" height="3" fill="#c89000" />
      <rect x="12" y="3" width="2" height="3" fill="#c89000" />
      <rect x="7" y="8" width="2" height="3" fill="#c89000" />
      <rect x="5" y="11" width="6" height="2" fill={INK} />
      <rect x="6" y="11" width="4" height="1" fill="#ffff00" />
      <rect x="3" y="13" width="10" height="2" fill={INK} />
      <rect x="4" y="13" width="8" height="1" fill="#c89000" />
    </>
  ),
  refresh: (
    <>
      <rect x="3" y="2" width="7" height="2" fill="#008000" />
      <rect x="2" y="4" width="2" height="5" fill="#008000" />
      <rect x="1" y="6" width="2" height="5" fill="#008000" />
      <rect x="3" y="11" width="7" height="2" fill="#008000" />
      <rect x="10" y="11" width="3" height="2" fill="#008000" />
      <rect x="12" y="3" width="2" height="2" fill="#008000" />
      <rect x="8" y="1" width="3" height="2" fill="#008000" />
      <rect x="9" y="3" width="2" height="2" fill="#008000" />
      <rect x="9" y="12" width="2" height="2" fill="#008000" />
      <rect x="11" y="10" width="3" height="2" fill="#008000" />
      <rect x="13" y="8" width="2" height="4" fill="#008000" />
    </>
  ),
  eye: (
    <>
      <rect x="2" y="5" width="2" height="2" fill={INK} />
      <rect x="4" y="4" width="2" height="2" fill={INK} />
      <rect x="6" y="3" width="4" height="2" fill={INK} />
      <rect x="10" y="4" width="2" height="2" fill={INK} />
      <rect x="12" y="5" width="2" height="2" fill={INK} />
      <rect x="4" y="9" width="2" height="2" fill={INK} />
      <rect x="10" y="9" width="2" height="2" fill={INK} />
      <rect x="6" y="10" width="4" height="2" fill={INK} />
      <rect x="5" y="6" width="6" height="5" fill="#ffffff" />
      <rect x="6" y="7" width="4" height="3" fill="#3a79c9" />
      <rect x="7" y="7" width="2" height="2" fill={INK} />
      <rect x="6" y="8" width="1" height="1" fill="#ffffff" />
    </>
  ),
  "eye-off": (
    <>
      <rect x="2" y="5" width="2" height="2" fill="#808080" />
      <rect x="12" y="5" width="2" height="2" fill="#808080" />
      <rect x="6" y="3" width="4" height="2" fill="#808080" />
      <rect x="4" y="7" width="8" height="2" fill="#c0c0c0" />
      <rect x="7" y="9" width="2" height="2" fill="#c0c0c0" />
      <rect x="1" y="12" width="3" height="2" fill="#b00000" />
      <rect x="4" y="10" width="3" height="2" fill="#b00000" />
      <rect x="7" y="8" width="2" height="2" fill="#b00000" />
      <rect x="9" y="6" width="3" height="2" fill="#b00000" />
      <rect x="12" y="4" width="3" height="2" fill="#b00000" />
    </>
  ),
  send: (
    <>
      <rect x="1" y="7" width="14" height="2" fill="#000080" />
      <rect x="3" y="3" width="12" height="2" fill="#3a79c9" />
      <rect x="5" y="5" width="10" height="2" fill="#86a9e0" />
      <rect x="3" y="9" width="10" height="2" fill="#86a9e0" />
      <rect x="1" y="11" width="12" height="2" fill="#3a79c9" />
      <rect x="4" y="6" width="5" height="4" fill="#ffffff" />
      <rect x="5" y="7" width="3" height="2" fill="#c0c0c0" />
      <rect x="13" y="5" width="2" height="2" fill="#000080" />
      <rect x="13" y="9" width="2" height="2" fill="#000080" />
    </>
  ),
  book: (
    <>
      <rect x="2" y="1" width="11" height="13" fill={INK} />
      <rect x="3" y="2" width="9" height="11" fill="#800000" />
      <rect x="4" y="3" width="7" height="9" fill="#f7e8cf" />
      <rect x="5" y="4" width="5" height="1" fill="#808080" />
      <rect x="5" y="6" width="4" height="1" fill="#808080" />
      <rect x="5" y="8" width="5" height="1" fill="#808080" />
      <rect x="12" y="4" width="2" height="7" fill="#ffff7f" />
    </>
  ),
  target: (
    <>
      <circle cx="8" cy="8" r="7" fill={INK} />
      <circle cx="8" cy="8" r="6" fill="#b00000" />
      <circle cx="8" cy="8" r="4" fill="#f7e8cf" />
      <circle cx="8" cy="8" r="2" fill="#b00000" />
      <rect x="7" y="0" width="2" height="3" fill="#f0c000" />
      <rect x="7" y="13" width="2" height="3" fill="#f0c000" />
      <rect x="0" y="7" width="3" height="2" fill="#f0c000" />
      <rect x="13" y="7" width="3" height="2" fill="#f0c000" />
    </>
  ),
  coffee: (
    <>
      <rect x="2" y="5" width="10" height="2" fill={INK} />
      <rect x="2" y="7" width="10" height="6" fill="#ffffff" />
      <rect x="3" y="8" width="8" height="4" fill="#6b3e14" />
      <rect x="12" y="7" width="2" height="4" fill={INK} />
      <rect x="11" y="7" width="2" height="4" fill="#ffffff" />
      <rect x="3" y="13" width="9" height="2" fill={INK} />
      <rect x="5" y="2" width="1" height="3" fill="#808080" />
      <rect x="7" y="1" width="1" height="4" fill="#808080" />
      <rect x="9" y="2" width="1" height="3" fill="#808080" />
    </>
  ),
  plane: (
    <>
      <rect x="7" y="1" width="3" height="8" fill={INK} />
      <rect x="8" y="1" width="1" height="8" fill="#ffffff" />
      <rect x="1" y="7" width="14" height="3" fill={INK} />
      <rect x="2" y="8" width="12" height="1" fill="#dfdfdf" />
      <rect x="4" y="10" width="8" height="2" fill="#c0c0c0" />
      <rect x="7" y="10" width="2" height="3" fill={INK} />
      <rect x="8" y="12" width="1" height="3" fill={INK} />
    </>
  ),
  medal: (
    <>
      <rect x="4" y="1" width="3" height="6" fill="#b00000" />
      <rect x="9" y="1" width="3" height="6" fill="#000080" />
      <circle cx="8" cy="10" r="5" fill={INK} />
      <circle cx="8" cy="10" r="4" fill="#f0c000" />
      <rect x="7" y="6" width="2" height="2" fill="#ffff7f" />
      <rect x="6" y="9" width="4" height="1" fill="#fffbc0" />
      <rect x="7" y="10" width="2" height="3" fill="#c89000" />
    </>
  ),
  keyboard: (
    <>
      <rect x="1" y="4" width="14" height="8" fill={INK} />
      <rect x="2" y="5" width="12" height="6" fill="#dfdfdf" />
      <rect x="3" y="6" width="2" height="1" fill="#606060" />
      <rect x="6" y="6" width="2" height="1" fill="#606060" />
      <rect x="9" y="6" width="2" height="1" fill="#606060" />
      <rect x="12" y="6" width="1" height="1" fill="#606060" />
      <rect x="4" y="8" width="2" height="1" fill="#606060" />
      <rect x="7" y="8" width="2" height="1" fill="#606060" />
      <rect x="10" y="8" width="3" height="1" fill="#606060" />
      <rect x="5" y="10" width="6" height="1" fill="#606060" />
    </>
  ),
};

interface PixelIconProps extends Omit<SVGProps<SVGSVGElement>, "name"> {
  name: IconName;
  size?: number;
  title?: string;
}

export function PixelIcon({
  name,
  size = 16,
  title,
  className,
  ...rest
}: PixelIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      style={{ imageRendering: "pixelated" }}
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      {ICONS[name]}
    </svg>
  );
}

interface BrandMarkProps {
  size?: number;
  className?: string;
}

/** Pixel-art Tower Bridge badge used by the title bar, hero and About dialog. */
export function BrandMark({ size = 48, className }: BrandMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      style={{ imageRendering: "pixelated" }}
      className={className}
      role="img"
      aria-label="Мост Bridge to English"
    >
      <rect width="48" height="48" fill="#0a0a0a" />
      <rect x="2" y="2" width="44" height="44" fill="#1d4f91" />
      <rect x="2" y="2" width="44" height="14" fill="#2d75c7" />
      <rect x="6" y="5" width="9" height="2" fill="#8ed7ff" />
      <rect x="33" y="4" width="7" height="2" fill="#8ed7ff" />
      <rect x="20" y="7" width="4" height="2" fill="#8ed7ff" />
      <rect x="35" y="8" width="3" height="2" fill="#8ed7ff" />
      <rect x="3" y="15" width="42" height="3" fill="#102b59" />
      <rect x="5" y="30" width="38" height="10" fill="#7a4a1f" />
      <rect x="5" y="31" width="38" height="2" fill="#d9a75f" />
      <rect x="5" y="33" width="38" height="1" fill="#4f2c0f" />
      <rect x="7" y="34" width="2" height="5" fill="#4f2c0f" />
      <rect x="14" y="34" width="2" height="5" fill="#4f2c0f" />
      <rect x="23" y="34" width="2" height="5" fill="#4f2c0f" />
      <rect x="32" y="34" width="2" height="5" fill="#4f2c0f" />
      <rect x="39" y="34" width="2" height="5" fill="#4f2c0f" />
      <rect x="9" y="18" width="9" height="15" fill="#0a0a0a" />
      <rect x="10" y="19" width="7" height="13" fill="#d7c39a" />
      <rect x="12" y="19" width="3" height="13" fill="#f7e8cf" />
      <rect x="11" y="16" width="5" height="4" fill="#0a0a0a" />
      <rect x="12" y="15" width="3" height="3" fill="#f0c000" />
      <rect x="30" y="18" width="9" height="15" fill="#0a0a0a" />
      <rect x="31" y="19" width="7" height="13" fill="#d7c39a" />
      <rect x="33" y="19" width="3" height="13" fill="#f7e8cf" />
      <rect x="32" y="16" width="5" height="4" fill="#0a0a0a" />
      <rect x="33" y="15" width="3" height="3" fill="#f0c000" />
      <rect x="11" y="23" width="5" height="2" fill="#0a0a0a" />
      <rect x="32" y="23" width="5" height="2" fill="#0a0a0a" />
      <rect x="18" y="27" width="12" height="2" fill="#0a0a0a" />
      <rect x="18" y="29" width="12" height="1" fill="#f7e8cf" />
      <rect x="21" y="23" width="1" height="4" fill="#f0c000" />
      <rect x="26" y="23" width="1" height="4" fill="#f0c000" />
      <rect x="5" y="40" width="38" height="4" fill="#0b3d66" />
      <rect x="7" y="41" width="7" height="1" fill="#7fd2ff" />
      <rect x="19" y="42" width="9" height="1" fill="#7fd2ff" />
      <rect x="34" y="41" width="6" height="1" fill="#7fd2ff" />
      <rect x="2" y="44" width="44" height="2" fill="#0a0a0a" />
      <rect x="2" y="2" width="2" height="44" fill="#0a0a0a" />
      <rect x="44" y="2" width="2" height="44" fill="#0a0a0a" />
    </svg>
  );
}
