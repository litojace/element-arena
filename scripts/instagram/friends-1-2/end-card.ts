/**
 * The end card, over the last scene as it plays on, as the approved pets and
 * New Year Reels have it, but lower: the friends cheer above it. The big logo, PLAY FREE in gold, "In-App Purchases",
 * Apple's own badge untouched and still, and Apple's credit at the very foot.
 * TikTok's cut has the logo alone.
 */
import { readFileSync } from "node:fs";
import { PICTURE } from "./plan";

export type Store = "instagram" | "tiktok";

const picture = (file: string) =>
  `data:image/svg+xml;base64,${readFileSync(file).toString("base64")}`;
/** The logo as players know it, for anything over about 160 px wide. */
export const LOGO = {
  src: picture("apps/client/public/assets/wordmark.svg"),
  ratio: 552 / 362.6,
};
/** Apple's file (toolbox.marketingtools.apple.com, white, en-us). */
const BADGE = {
  src: picture("scripts/instagram/app-store-white.svg"),
  ratio: 119.66407 / 40,
  height: 124,
  top: 1292,
};
const CREDIT =
  "Apple, the Apple logo and App Store are trademarks of Apple Inc.";
const INK = "#1b1530";
const CREAM = "#fff8e6";
/** The logo's top and width; alone, it stands lower and larger. */
const LOGO_AT = {
  instagram: { top: 778, width: 480 },
  tiktok: { top: 850, width: 600 },
};
/** Seconds into the card each part comes in, from and to. The shade comes with
 * the camera's move out, over the floor's number; the rest once it is there. */
export const PARTS = {
  shade: [-1.2, -0.5],
  logo: [0.1, 0.5],
  badge: [0.1, 0.5],
  free: [0.45, 0.85],
  note: [0.75, 1.1],
} as const;
export type Part = keyof typeof PARTS;

/** How far in a part is, `t` seconds into the card: 0 to 1, eased. */
export function partAt(part: Part, t: number) {
  const [from, to] = PARTS[part];
  const k = Math.max(0, Math.min(1, (t - from) / (to - from)));
  return k * k * (3 - 2 * k);
}

const line = (text: string, y: number, style: string, edge: number) =>
  `<text x="${PICTURE.width / 2}" y="${y}" text-anchor="middle" stroke="${INK}" stroke-width="${edge}" stroke-linejoin="round" paint-order="stroke" style="${style}">${text}</text>`;
const layer = (part: Part, body: string, style = "") =>
  `<div data-part="${part}" style="position:absolute;inset:0;opacity:0;${style}">${body}</div>`;
const svg = (body: string) =>
  `<svg width="${PICTURE.width}" height="${PICTURE.height}" style="position:absolute;inset:0">${body}</svg>`;

export function endCard(store: Store) {
  const logo = LOGO_AT[store];
  const wide = BADGE.height * BADGE.ratio;
  const card = [
    layer(
      "shade",
      "",
      "background:linear-gradient(180deg, rgba(20,14,40,0) 640px, rgba(20,14,40,.6) 860px, rgba(20,14,40,.6) 1420px, rgba(20,14,40,.25) 1700px)",
    ),
    layer(
      "logo",
      `<img src="${LOGO.src}" style="position:absolute;left:${(PICTURE.width - logo.width) / 2}px;top:${logo.top}px;width:${logo.width}px;filter:drop-shadow(0 7px 8px rgba(20,14,40,.5))">`,
      `transform-origin:540px ${logo.top + logo.width / LOGO.ratio / 2}px`,
    ),
  ];
  if (store === "instagram") {
    const anton = "font:400 104px Anton";
    const free = (fill: string, x: number, y: number) =>
      `<g transform="translate(${x} ${y})">${line("PLAY FREE", 1202, `${anton};fill:${fill}`, fill.startsWith("url") ? 13 : 0)}</g>`;
    card.push(
      layer(
        "badge",
        `<img src="${BADGE.src}" style="position:absolute;left:${(PICTURE.width - wide) / 2}px;top:${BADGE.top}px;width:${wide}px;height:${BADGE.height}px">
        ${svg(`<g opacity=".85">${line(CREDIT, 1868, `font:600 22px Archivo;word-spacing:2px;fill:${CREAM}`, 4)}</g>`)}`,
      ),
      layer(
        "free",
        svg(
          `<defs><linearGradient id="gold" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="1118" y2="1202"><stop offset="0" stop-color="#ffdc70"/><stop offset="1" stop-color="#ffc33c"/></linearGradient></defs>${free("rgba(0,0,0,.45)", 6, 8)}${free("url(#gold)", 0, 0)}`,
        ),
        "transform-origin:540px 1202px",
      ),
      layer(
        "note",
        svg(
          line(
            "In-App Purchases",
            1255,
            `font:600 38px Archivo;fill:${CREAM}`,
            7,
          ),
        ),
      ),
    );
  }
  return card.join("\n");
}
