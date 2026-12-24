/**
 * The version 1.1 Reel's words (README.md here), as pages the size of the
 * frame: bare Anton capitals over the court, cream with an ink edge, and
 * the wordmark with the one gold button at the end. No band, plate or
 * frame: the game fills the picture.
 */
import { readFileSync } from "node:fs";
import { FONT_FACES } from "../../app-store/fonts";
import { COVER } from "../../tiktok/safe-zone";
import { token } from "../../tiktok/tokens";
import { KEEP } from "../reel-page";
import type { ShotName } from "./plan";
import type { Poster } from "./posters";

const INK = token("--ink");
const PAPER = token("--paper");
const GOLD = token("--gold");
const WORDMARK = readFileSync("scripts/app-store/wordmark.svg", "utf8").replace(
  "<svg ",
  '<svg width="100%" height="100%" ',
);

type Said = Exclude<ShotName, "end">;

/** What each shot says, line by line: a small line, then the big ones. */
export const LINES: Record<Said, { small: string; big: string[] }> = {
  gift: { small: "TussleTails 1.1", big: ["Fresh out", "of the box"] },
  supernova: {
    small: "New entrances & finales",
    big: ["Over 50", "little scenes"],
  },
  globe: { small: "Win a round?", big: ["Become a", "snow globe"] },
  thunder: { small: "New sounds all over", big: ["Turn it up!"] },
  doughnut: { small: "27 fresh auras", big: ["Yes, one's", "a doughnut"] },
};
export const END = { button: "Update now", small: "On the App Store" };

/** As wide as the words may be, centred in the frame. */
const WIDE = 2 * (KEEP.right - COVER.width / 2);
/** Anton's widest capitals, per letter, of the letter's height. */
const PER_LETTER = 0.49;
const size = (text: string, most: number) =>
  Math.min(most, Math.floor(WIDE / (text.length * PER_LETTER)));

const page = (body: string, background = "transparent") =>
  `<!doctype html><meta charset="utf-8"><style>
${FONT_FACES}
* { box-sizing: border-box; }
:root { font-synthesis: none; }
html, body { margin: 0; overflow: hidden; background: ${background}; }
.page { position: relative; width: ${COVER.width}px; height: ${COVER.height}px; overflow: hidden; }
.stack { position: absolute; left: 0; right: 0; top: ${KEEP.top + 14}px; display: flex; flex-direction: column; align-items: center; }
.bare { display: block; width: 100%; height: 1.28em; overflow: visible; filter: drop-shadow(0 .06em 0 ${INK}); }
.bare text { font-family: Anton; text-transform: uppercase; letter-spacing: .015em; text-anchor: middle; fill: ${PAPER};
  stroke: ${INK}; stroke-width: .15em; stroke-linejoin: round; paint-order: stroke fill; }
.button { font-family: Anton; text-transform: uppercase; letter-spacing: .02em; line-height: 1.2; white-space: nowrap; color: ${INK};
  background: ${GOLD}; border: 7px solid ${INK}; border-radius: 18px; box-shadow: 0 10px 0 ${INK}; }
.pressed { transform: translateY(8px); box-shadow: 0 2px 0 ${INK}; }
</style><div class="page">${body}</div>`;

/** Ink from the frame's top, so cream words read on the palest court. */
const SHADE = `<div style="position:absolute;inset:0;background:linear-gradient(180deg, ${INK}8c 0, ${INK}66 26%, ${INK}00 46%)"></div>`;

/** A bare line. As SVG text: its edge has round joins, where HTML's shows teeth on a comma. */
const bare = (text: string, most: number, keep: string) =>
  `<svg class="bare" style="font-size:${size(text, most)}px"><text x="50%" y="1.03em" data-keep="${keep}">${text.replace("&", "&amp;")}</text></svg>`;

/** A small line over big ones, the big ones all the longest one's size. */
const lines = (small: string, big: string[], most: number) =>
  bare(small, most * 0.535, "small") +
  big
    .map((b) =>
      bare(b, Math.min(...big.map((other) => size(other, most))), "big"),
    )
    .join("");

export const shadePage = () => page(SHADE);
export const linePage = (shot: Said) =>
  page(
    `<div class="stack">${lines(LINES[shot].small, LINES[shot].big, 172)}</div>`,
  );

const mark = (height: number) =>
  `<div data-keep="wordmark" style="height:${height}px;width:${(height * 640) / 380}px;filter:drop-shadow(0 9px 0 ${INK}99)">${WORDMARK}</div>`;

/** The gold button's words, with the room round them the game's has. */
const button = (text: string, height: number, pressed: boolean) =>
  `<div class="button${pressed ? " pressed" : ""}" data-keep="button" style="font-size:${height}px;padding:.1em 1.1em .06em">${text}</div>`;

/** The end card; `pressed`: its button held down, for the moment of the tap. */
export const endPage = (pressed = false) =>
  page(
    `<div class="stack" style="top:${KEEP.top}px">${mark(262)}
     <div style="margin:20px 0 16px">${button(END.button, 80, pressed)}</div>${bare(END.small, 62, "small")}</div>`,
  );

/** A still picture with words: the wordmark, the lines. */
export const posterPage = (picture: string, { small, big }: Poster) =>
  page(
    `<img src="file://${picture}" style="position:absolute;inset:0;width:100%;height:100%">${SHADE}
     <div class="stack" style="top:${KEEP.top}px">${mark(250)}<div style="height:22px"></div>${lines(small, big, 150)}</div>`,
    INK,
  );
