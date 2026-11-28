export const GALLERY_WIDTH = 960;
export const GALLERY_HEIGHT = 440;
export const TARGET_WIDTH = 168;
export const TARGET_HEIGHT = 76;
export const LANE_TOP = 32;
export const LANE_HEIGHT = 80;
export const TARGET_COUNT = 5;

export interface TargetPalette {
  accent: string;
  light: string;
  dark: string;
}

export const TARGET_PALETTES: TargetPalette[] = [
  { accent: "#b23a3a", light: "#ff8a6a", dark: "#641d1d" },
  { accent: "#2d69b3", light: "#68b7ff", dark: "#173b68" },
  { accent: "#2d8b57", light: "#79e39b", dark: "#164e31" },
  { accent: "#8a5ab3", light: "#d39dff", dark: "#4a2b68" },
  { accent: "#c08020", light: "#ffd75a", dark: "#6e4310" },
];

/** A compact 5×7 bitmap font so target labels stay genuinely pixel-sharp. */
const PIXEL_FONT: Record<string, string[]> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".####", "#....", "#....", "#.###", "#...#", "#...#", ".###."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  J: ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
  "0": [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", "#####"],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  "3": ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  " ": ["...", "...", "...", "...", "...", "...", "..."],
};

function measurePixelText(text: string, scale: number): number {
  return Math.max(0, text.length * 6 * scale - scale);
}

function pixelTextSvg(
  text: string,
  x: number,
  y: number,
  scale: number,
  color: string,
): string {
  let result = "";
  let cursor = x;
  for (const character of text.toUpperCase()) {
    const glyph = PIXEL_FONT[character] ?? PIXEL_FONT[" "];
    glyph.forEach((row, rowIndex) => {
      for (let column = 0; column < row.length; column += 1) {
        if (row[column] === "#") {
          result += `<rect x="${cursor + column * scale}" y="${y + rowIndex * scale}" width="${scale}" height="${scale}" fill="${color}"/>`;
        }
      }
    });
    cursor += 6 * scale;
  }
  return result;
}

export function createTargetSvg(
  word: string,
  shortcutNumber: number,
  palette: TargetPalette,
): string {
  const scale = 2;
  const label = word.toUpperCase();
  const textWidth = measurePixelText(label, scale);
  const textX = Math.round((TARGET_WIDTH - textWidth) / 2);
  const numberWidth = measurePixelText(String(shortcutNumber), scale);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${TARGET_WIDTH}" height="${TARGET_HEIGHT}" viewBox="0 0 ${TARGET_WIDTH} ${TARGET_HEIGHT}" shape-rendering="crispEdges">
    <rect x="53" y="0" width="2" height="3" fill="#07161a"/>
    <rect x="113" y="0" width="2" height="3" fill="#07161a"/>
    <rect x="12" y="3" width="154" height="70" fill="#07161a"/>
    <rect x="15" y="4" width="150" height="68" fill="${palette.dark}"/>
    <rect x="9" y="9" width="160" height="60" fill="#07161a"/>
    <rect x="12" y="10" width="154" height="58" fill="${palette.accent}"/>
    <rect x="15" y="13" width="148" height="52" fill="#f2ddae"/>
    <rect x="18" y="16" width="142" height="46" fill="#f9efcf"/>
    <rect x="15" y="13" width="148" height="2" fill="${palette.light}"/>
    <rect x="14" y="20" width="3" height="26" fill="#ffe8a3"/>
    <rect x="154" y="28" width="3" height="16" fill="${palette.light}"/>
    <rect x="22" y="24" width="132" height="30" fill="#12100a"/>
    <rect x="24" y="26" width="128" height="26" fill="#fff3d2"/>
    <rect x="27" y="29" width="122" height="1" fill="#d9b879"/>
    <rect x="27" y="48" width="122" height="1" fill="#d9b879"/>
    ${pixelTextSvg(label, textX, 33, scale, "#17130a")}
    <rect x="2" y="2" width="25" height="21" fill="#07161a"/>
    <rect x="4" y="4" width="21" height="17" fill="#ffff7f"/>
    <rect x="5" y="5" width="19" height="2" fill="#fffbc0"/>
    ${pixelTextSvg(String(shortcutNumber), Math.round((26 - numberWidth) / 2), 6, scale, "#1a1a00")}
    <rect x="14" y="59" width="4" height="4" fill="#07161a"/>
    <rect x="15" y="60" width="2" height="2" fill="${palette.light}"/>
    <rect x="150" y="59" width="4" height="4" fill="#07161a"/>
    <rect x="151" y="60" width="2" height="2" fill="${palette.light}"/>
    <rect x="36" y="69" width="14" height="3" fill="#07161a"/>
    <rect x="40" y="71" width="6" height="3" fill="${palette.accent}"/>
    <rect x="118" y="69" width="14" height="3" fill="#07161a"/>
    <rect x="122" y="71" width="6" height="3" fill="${palette.accent}"/>
    <rect x="12" y="3" width="154" height="1" fill="${palette.light}"/>
  </svg>`;
}

export function galleryBackgroundSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${GALLERY_WIDTH}" height="${GALLERY_HEIGHT}" viewBox="0 0 ${GALLERY_WIDTH} ${GALLERY_HEIGHT}" shape-rendering="crispEdges">
    <defs>
      <pattern id="wallpaper" width="48" height="48" patternUnits="userSpaceOnUse">
        <rect width="48" height="48" fill="#0f3540"/>
        <rect width="24" height="24" fill="#103a46"/>
        <rect x="24" y="24" width="24" height="24" fill="#103a46"/>
        <rect x="22" y="0" width="2" height="48" fill="#0d303a"/>
        <rect x="46" y="0" width="2" height="48" fill="#123f4b"/>
        <rect x="0" y="22" width="24" height="2" fill="#0d303a"/>
        <rect x="24" y="46" width="24" height="2" fill="#123f4b"/>
      </pattern>
      <pattern id="planks" width="64" height="16" patternUnits="userSpaceOnUse">
        <rect width="64" height="16" fill="#6d4428"/>
        <rect y="0" width="64" height="2" fill="#8b5a35"/>
        <rect y="14" width="64" height="2" fill="#4e2e1a"/>
        <rect x="31" width="2" height="16" fill="#58351e"/>
      </pattern>
    </defs>

    <rect width="960" height="440" fill="#06161b"/>
    <rect x="8" y="8" width="944" height="424" fill="url(#wallpaper)"/>
    <rect x="8" y="8" width="944" height="20" fill="#071e25"/>
    <rect x="8" y="27" width="944" height="3" fill="#1d5d68"/>
    <rect x="8" y="8" width="8" height="424" fill="#09242b"/>

    <!-- carnival pennants -->
    <rect x="16" y="17" width="928" height="2" fill="#07161a"/>
    <g>
      <rect x="54" y="19" width="12" height="4" fill="#b23a3a"/><rect x="57" y="23" width="6" height="3" fill="#b23a3a"/><rect x="59" y="26" width="2" height="2" fill="#b23a3a"/>
      <rect x="174" y="19" width="12" height="4" fill="#d7b13e"/><rect x="177" y="23" width="6" height="3" fill="#d7b13e"/><rect x="179" y="26" width="2" height="2" fill="#d7b13e"/>
      <rect x="294" y="19" width="12" height="4" fill="#2d69b3"/><rect x="297" y="23" width="6" height="3" fill="#2d69b3"/><rect x="299" y="26" width="2" height="2" fill="#2d69b3"/>
      <rect x="414" y="19" width="12" height="4" fill="#2d8b57"/><rect x="417" y="23" width="6" height="3" fill="#2d8b57"/><rect x="419" y="26" width="2" height="2" fill="#2d8b57"/>
      <rect x="534" y="19" width="12" height="4" fill="#b23a3a"/><rect x="537" y="23" width="6" height="3" fill="#b23a3a"/><rect x="539" y="26" width="2" height="2" fill="#b23a3a"/>
      <rect x="654" y="19" width="12" height="4" fill="#d7b13e"/><rect x="657" y="23" width="6" height="3" fill="#d7b13e"/><rect x="659" y="26" width="2" height="2" fill="#d7b13e"/>
      <rect x="774" y="19" width="12" height="4" fill="#2d69b3"/><rect x="777" y="23" width="6" height="3" fill="#2d69b3"/><rect x="779" y="26" width="2" height="2" fill="#2d69b3"/>
      <rect x="894" y="19" width="12" height="4" fill="#2d8b57"/><rect x="897" y="23" width="6" height="3" fill="#2d8b57"/><rect x="899" y="26" width="2" height="2" fill="#2d8b57"/>
    </g>

    <!-- string lights -->
    <g>
      <rect x="40" y="8" width="2" height="8" fill="#041114"/><rect x="36" y="16" width="10" height="8" fill="#07161a"/><rect x="38" y="18" width="6" height="4" fill="#ffe878"/><rect x="39" y="18" width="2" height="2" fill="#fffbd0"/>
      <rect x="160" y="8" width="2" height="8" fill="#041114"/><rect x="156" y="16" width="10" height="8" fill="#07161a"/><rect x="158" y="18" width="6" height="4" fill="#ffe878"/><rect x="159" y="18" width="2" height="2" fill="#fffbd0"/>
      <rect x="280" y="8" width="2" height="8" fill="#041114"/><rect x="276" y="16" width="10" height="8" fill="#07161a"/><rect x="278" y="18" width="6" height="4" fill="#ffe878"/><rect x="279" y="18" width="2" height="2" fill="#fffbd0"/>
      <rect x="400" y="8" width="2" height="8" fill="#041114"/><rect x="396" y="16" width="10" height="8" fill="#07161a"/><rect x="398" y="18" width="6" height="4" fill="#ffe878"/><rect x="399" y="18" width="2" height="2" fill="#fffbd0"/>
      <rect x="520" y="8" width="2" height="8" fill="#041114"/><rect x="516" y="16" width="10" height="8" fill="#07161a"/><rect x="518" y="18" width="6" height="4" fill="#ffe878"/><rect x="519" y="18" width="2" height="2" fill="#fffbd0"/>
      <rect x="640" y="8" width="2" height="8" fill="#041114"/><rect x="636" y="16" width="10" height="8" fill="#07161a"/><rect x="638" y="18" width="6" height="4" fill="#ffe878"/><rect x="639" y="18" width="2" height="2" fill="#fffbd0"/>
      <rect x="760" y="8" width="2" height="8" fill="#041114"/><rect x="756" y="16" width="10" height="8" fill="#07161a"/><rect x="758" y="18" width="6" height="4" fill="#ffe878"/><rect x="759" y="18" width="2" height="2" fill="#fffbd0"/>
      <rect x="880" y="8" width="2" height="8" fill="#041114"/><rect x="876" y="16" width="10" height="8" fill="#07161a"/><rect x="878" y="18" width="6" height="4" fill="#ffe878"/><rect x="879" y="18" width="2" height="2" fill="#fffbd0"/>
    </g>

    <!-- wall lamps and decals -->
    <g opacity="0.8">
      <rect x="50" y="92" width="4" height="28" fill="#07161a"/><rect x="40" y="118" width="24" height="10" fill="#07161a"/><rect x="44" y="120" width="16" height="4" fill="#f0c000"/>
      <rect x="906" y="92" width="4" height="28" fill="#07161a"/><rect x="896" y="118" width="24" height="10" fill="#07161a"/><rect x="900" y="120" width="16" height="4" fill="#f0c000"/>
      <rect x="48" y="146" width="8" height="2" fill="#2b7680"/><rect x="52" y="142" width="2" height="10" fill="#2b7680"/>
      <rect x="904" y="146" width="8" height="2" fill="#2b7680"/><rect x="908" y="142" width="2" height="10" fill="#2b7680"/>
      <rect x="88" y="300" width="4" height="4" fill="#2b7680"/><rect x="92" y="304" width="4" height="4" fill="#2b7680"/>
      <rect x="864" y="300" width="4" height="4" fill="#2b7680"/><rect x="868" y="304" width="4" height="4" fill="#2b7680"/>
    </g>

    <!-- side drapes -->
    <g>
      <rect x="16" y="30" width="28" height="360" fill="#6b1820"/>
      <rect x="20" y="30" width="6" height="360" fill="#8f252c"/>
      <rect x="32" y="30" width="4" height="360" fill="#4d0e16"/>
      <rect x="43" y="30" width="2" height="360" fill="#d7b13e"/>
      <rect x="916" y="30" width="28" height="360" fill="#6b1820"/>
      <rect x="920" y="30" width="6" height="360" fill="#8f252c"/>
      <rect x="932" y="30" width="4" height="360" fill="#4d0e16"/>
      <rect x="913" y="30" width="2" height="360" fill="#d7b13e"/>
      <rect x="16" y="30" width="28" height="6" fill="#d7b13e"/>
      <rect x="916" y="30" width="28" height="6" fill="#d7b13e"/>
      <rect x="16" y="384" width="28" height="6" fill="#d7b13e"/>
      <rect x="916" y="384" width="28" height="6" fill="#d7b13e"/>
    </g>

    <!-- dim wall letters -->
    <g opacity="0.22">
      <rect x="686" y="104" width="10" height="42" fill="#8ed7d7"/><rect x="696" y="104" width="16" height="10" fill="#8ed7d7"/><rect x="712" y="104" width="10" height="42" fill="#8ed7d7"/><rect x="700" y="136" width="8" height="10" fill="#8ed7d7"/>
      <rect x="744" y="104" width="32" height="10" fill="#8ed7d7"/><rect x="754" y="114" width="10" height="32" fill="#8ed7d7"/>
      <rect x="802" y="104" width="32" height="10" fill="#8ed7d7"/><rect x="804" y="114" width="10" height="32" fill="#8ed7d7"/><rect x="822" y="114" width="10" height="32" fill="#8ed7d7"/>
    </g>

    <!-- bullet marks for character -->
    <g opacity="0.55">
      <rect x="620" y="90" width="4" height="4" fill="#041114"/><rect x="618" y="92" width="8" height="1" fill="#041114" opacity="0.6"/>
      <rect x="160" y="160" width="4" height="4" fill="#041114"/>
      <rect x="800" y="238" width="4" height="4" fill="#041114"/>
      <rect x="108" y="252" width="3" height="3" fill="#041114"/>
    </g>

    <!-- floor and stage -->
    <rect x="8" y="388" width="944" height="44" fill="url(#planks)"/>
    <rect x="8" y="385" width="944" height="5" fill="#28170d"/>
    <rect x="8" y="385" width="944" height="2" fill="#a16a3c"/>
    <rect x="16" y="388" width="928" height="3" fill="#402413"/>
    <rect x="8" y="430" width="944" height="2" fill="#07161a"/>
    <rect x="8" y="8" width="2" height="424" fill="#07161a"/>
    <rect x="950" y="8" width="2" height="424" fill="#07161a"/>
    <rect x="8" y="8" width="944" height="2" fill="#1d5d68"/>
    <rect x="8" y="430" width="944" height="2" fill="#02090b"/>
  </svg>`;
}

export function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
