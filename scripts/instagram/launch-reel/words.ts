/**
 * The launch Reel's words and bands (README.md here), as pages the size of
 * the frame: a band's backdrop and a line for each shot, and the end card.
 * Poster's look: Anton capitals in ink on a cream plate, its left edge in
 * the colour the game gives the mode on screen (--mode-*), the bands that
 * colour deepened with ink under Poster's halftone.
 */
import { readFileSync } from "node:fs";
import { FONT_FACES } from "../../app-store/fonts";
import { COVER } from "../../tiktok/safe-zone";
import { token } from "../../tiktok/tokens";
import { KEEP } from "../reel-page";
import { PICTURE, type ShotName } from "./plan";

export const INK = token("--ink");
export const PAPER = token("--paper");
const FIRE = token("--el-fire");
export const WORDMARK = readFileSync(
  "scripts/app-store/wordmark.svg",
  "utf8",
).replace(
  "<svg ",
  // (Its plate's outline reaches a little past its own box, lower left.)
  '<svg width="100%" height="100%" style="overflow:visible" ',
);

/** The nine elements, as the game's --el-* tokens. */
const ELEMENTS = [
  "fire",
  "earth",
  "electric",
  "light",
  "nature",
  "water",
  "shadow",
  "psychic",
  "aura",
] as const;

type Line = {
  /** One line, or the hook's small line over a big one. */
  text: string;
  big?: string;
  /** The plate's edge, top to bottom, and the band's colour. */
  edge: string[];
  band: string;
};

/** The Reel's news, on the first shot and the end card alike. */
const NEWS = { text: "Out now on the", big: "App Store" };

/** What each shot says. Its numbers are checked against the game's (words-check.ts). */
export const LINES: Record<Exclude<ShotName, "end">, Line> = {
  hook: {
    ...NEWS,
    edge: [token("--mode-teams")],
    band: token("--mode-teams"),
  },
  duel: {
    text: "1v1. Zero chill.",
    edge: [token("--mode-duel")],
    band: token("--mode-duel"),
  },
  raid: {
    text: "7 giant raid bosses",
    edge: [token("--mode-raids")],
    band: token("--mode-raids"),
  },
  spire: {
    text: "The Spire: 70 floors",
    edge: [token("--mode-spire")],
    band: token("--mode-spire"),
  },
  // Every element at once: the edge has all nine, the band none of them.
  fighters: {
    text: "18 fighters. Pick your main",
    edge: ELEMENTS.map((e) => token(`--el-${e}`)),
    band: PAPER,
  },
};

/** The end card's words, as the App Store preview has them. */
export const END = {
  free: "Free to play",
  small: "In-App Purchases",
};

/** A page the size of the frame, in Poster's type and plates. */
export const shell = (body: string, background = "transparent") =>
  `<!doctype html><meta charset="utf-8"><style>
${FONT_FACES}
* { box-sizing: border-box; }
:root { font-synthesis: none; }
html, body { margin: 0; overflow: hidden; background: ${background}; }
.page { position: relative; width: ${COVER.width}px; height: ${COVER.height}px; overflow: hidden; }
.plate { display: flex; align-items: stretch; background: ${PAPER}; border: 7px solid ${INK}; border-radius: 16px; box-shadow: 9px 11px 0 ${INK}; overflow: hidden; white-space: nowrap; }
.plate > i { width: 24px; border-right: 6px solid ${INK}; flex: none; }
.words { font-family: Anton; text-transform: uppercase; letter-spacing: .02em; color: ${INK}; }
</style><div class="page">${body}</div>`;

export const HALFTONE = `radial-gradient(circle, ${INK}38 2.8px, transparent 3.6px) 0 0 / 18px 18px`;
/** A colour deepened with ink, as the bands and the end card's rays use it. */
export const deep = (colour: string, share: number) =>
  `color-mix(in srgb, ${colour} ${share}%, ${INK})`;

/** The bands above and below the picture, with an ink rule at its edges. */
export function bandPage(shot: Exclude<ShotName, "end">) {
  const { band } = LINES[shot];
  const strong = band === PAPER ? 26 : 52;
  return shell(
    `<div style="position:absolute;inset:0;background:linear-gradient(180deg, ${deep(band, strong)} 0, ${deep(band, strong * 0.6)} 100%)"></div>
     <div style="position:absolute;inset:0;background:${HALFTONE}"></div>
     <div style="position:absolute;left:0;right:0;top:${PICTURE.y - 10}px;height:${PICTURE.height + 20}px;background:${INK}"></div>`,
    INK,
  );
}

/** A plate's edge in one colour, or several top to bottom. */
export const edgeFill = (edge: string[]) =>
  edge.length === 1
    ? edge[0]
    : `linear-gradient(180deg, ${edge
        .map(
          (c, i) =>
            `${c} ${(i * 100) / edge.length}% ${((i + 1) * 100) / edge.length}%`,
        )
        .join(", ")})`;

/** One line's size: as big as the safe zone's width takes, never past this. */
const LINE = { most: 86, perLetter: 0.47 };
const lineSize = (text: string) =>
  Math.min(
    LINE.most,
    Math.floor((KEEP.right - KEEP.left - 110) / (text.length * LINE.perLetter)),
  );

/** The news as it stands on a plate: the small line over the big one. */
const newsWords = (big: number) =>
  `<div class="words" style="padding:${0.14 * big}px ${0.32 * big}px ${0.1 * big}px ${0.26 * big}px">
    <div style="font-size:${0.43 * big}px;line-height:1.2">${NEWS.text}</div>
    <div style="font-size:${big}px;line-height:1.14">${NEWS.big}</div>
  </div>`;

/** A shot's line on its plate, sitting on the picture's top edge. */
export function linePage(shot: Exclude<ShotName, "end">) {
  const { text, big, edge } = LINES[shot];
  const size = lineSize(text);
  const words = big
    ? newsWords(116)
    : `<div class="words" style="font-size:${size}px;line-height:1.2;padding:${0.2 * size}px ${0.46 * size}px ${0.14 * size}px ${0.38 * size}px">${text}</div>`;
  return shell(
    `<div style="position:absolute;left:${KEEP.left + 6}px;${big ? `top:${KEEP.top + 18}px` : `bottom:${COVER.height - PICTURE.y - 42}px`};transform:rotate(-1.6deg);transform-origin:left center" data-keep="line">
       <div class="plate"><i style="background:${edgeFill(edge)}"></i>${words}</div>
     </div>`,
  );
}

/**
 * An end card's ground: a colour deepened with ink, and rays from `heart` px
 * down that the edit turns slowly (`#rays`).
 */
export function raysOn(colour: string, heart: number) {
  const rays = Array.from(
    { length: 16 },
    (_, i) =>
      `${i % 2 ? "transparent" : `${PAPER}1f`} ${(i * 360) / 16}deg ${((i + 1) * 360) / 16}deg`,
  ).join(", ");
  return `<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% ${heart}px, ${deep(colour, 62)} 0, ${deep(colour, 30)} 1100px)"></div>
     <div id="rays" style="position:absolute;left:${540 - 1500}px;top:${heart - 1500}px;width:3000px;height:3000px;background:conic-gradient(${rays})"></div>
     <div style="position:absolute;inset:0;background:${HALFTONE};opacity:.6"></div>`;
}

/**
 * The end card: the wordmark on rays in Pyranda's element (the fire fox
 * leads the raid shot, as the preview), then the Reel's news. The edit turns
 * `#rays` slowly (edit.ts).
 */
export function endPage() {
  const heart = 700;
  const mark = 470;
  return shell(
    `${raysOn(FIRE, heart)}
     <div style="position:absolute;left:0;right:0;top:${heart - mark / 2 - 60}px;display:flex;flex-direction:column;align-items:center">
       <div id="mark" data-keep="wordmark" style="height:${mark}px;width:${(mark * 640) / 380}px;filter:drop-shadow(10px 12px 0 ${INK}99)">${WORDMARK}</div>
       <div data-keep="out" class="plate" style="margin-top:56px;transform:rotate(-1.6deg)">${newsWords(150)}</div>
       <div data-keep="free" class="words" style="margin-top:58px;font-size:84px;line-height:1.2;color:${PAPER};-webkit-text-stroke:6px ${INK};paint-order:stroke fill;text-shadow:4px 6px 0 ${INK}8c">${END.free}</div>
       <div data-keep="iap" style="margin-top:22px;font:600 34px/1.3 Archivo;letter-spacing:.02em;color:${PAPER};text-shadow:0 2px 4px ${INK}cc">${END.small}</div>
     </div>`,
    INK,
  );
}

/**
 * The cover, also the Reel's story: the picture (cover.spec.ts) to every
 * edge, the wordmark over it and the news under the fighters, on ink
 * shades that keep both easy to read.
 */
export function coverPage(picture: string) {
  const mark = 290;
  // Solid ink at the very edges, where Instagram's own bars sit.
  const shade = (from: string, solid: string, to: string) =>
    `linear-gradient(${from}, ${INK} 0, ${INK} ${solid}, ${INK}00 ${to})`;
  return shell(
    `<img src="file://${picture}" style="position:absolute;inset:0;width:100%;height:100%">
     <div style="position:absolute;inset:0;background:${shade("180deg", "6%", "32%")}, ${shade("0deg", "13%", "36%")}"></div>
     <div style="position:absolute;left:0;right:0;top:${KEEP.top + 6}px;display:flex;justify-content:center">
       <div data-keep="wordmark" style="height:${mark}px;width:${(mark * 640) / 380}px;filter:drop-shadow(9px 11px 0 ${INK}99)">${WORDMARK}</div>
     </div>
     <div style="position:absolute;left:0;right:0;bottom:${COVER.height - KEEP.bottom + 14}px;display:flex;justify-content:center">
       <div data-keep="news" class="plate" style="transform:rotate(-1.6deg)">${newsWords(152)}</div>
     </div>`,
    INK,
  );
}
