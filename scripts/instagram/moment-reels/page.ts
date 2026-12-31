/**
 * The page a Reel's frames are drawn on (README.md here): the filmed frame,
 * and over it the words, the count, the mark, the rewind's sign, the logo and
 * the end card. All bare, with an ink edge: nobody presses them.
 */
import { FONT_FACES } from "../../app-store/fonts";
import { KEEP } from "../reel-page";
import { LOGO, PARTS, endCard, type Part, type Store } from "./end-card";
import type { Overlay } from "./overlay";
import { FPS, PICTURE } from "./plan";
import { comesOn, shownFrames } from "./edit-list";
import type { Push } from "./push-in";
import type { Caption, Reel } from "./reel";

const INK = "#1b1530";
const CREAM = "#fff8e6";
/** Words sit in the middle, as far from it as the nearer safe edge. */
const REACH = Math.min(
  KEEP.right - PICTURE.width / 2,
  PICTURE.width / 2 - KEEP.left,
);
const WORDS = { size: 92, count: 76, low: 1330, underCount: 104 };
const LOGO_SIZE = { width: 250, top: 1410, aside: 225 };

const words = (size: number) =>
  `font:400 ${size}px/1.18 Anton;text-transform:uppercase;letter-spacing:.01em;color:${CREAM};-webkit-text-stroke:${Math.round(size * 0.16)}px ${INK};paint-order:stroke fill;text-shadow:0 5px 0 ${INK}`;
const middle = `position:absolute;left:${PICTURE.width / 2 - REACH}px;width:${2 * REACH}px;text-align:center`;

/** The mark: an arrow pointing down at its spot, its tip at 0, 0. */
const MARK = `<path d="M0 0 L-46 -50 H-19 V-104 H19 V-50 H46 Z" fill="${CREAM}" stroke="${INK}" stroke-width="10" stroke-linejoin="round" paint-order="stroke"/>`;
const BACK = `<path d="M0 -44 V44 L-70 0 Z M74 -44 V44 L4 0 Z" fill="${CREAM}" stroke="${INK}" stroke-width="16" stroke-linejoin="round" paint-order="stroke"/>`;

/** Top words stand under the count, or in its place before it first shows. */
export function captionTop(reel: Reel, { place, until }: Caption) {
  if (place === "low") return WORDS.low;
  const first =
    reel.counter &&
    comesOn(shownFrames(reel.edit), reel.counter.ticks[0]) / FPS;
  return (
    KEEP.top + (first !== undefined && until > first ? WORDS.underCount : 0)
  );
}

export function reelPage(reel: Reel, store: Store) {
  const captions = reel.captions
    .map(
      (caption, i) =>
        `<div data-caption="${i}" style="${middle};top:${captionTop(reel, caption)}px;opacity:0"><span data-keep="${caption.text}" data-over style="display:inline-block;padding:0 8px;text-wrap:balance;${words(WORDS.size)}">${caption.text}</span></div>`,
    )
    .join("\n");
  const counter = reel.counter
    ? `<div id="count" style="${middle};top:${KEEP.top}px"><span data-keep="count" data-over style="display:inline-block;padding:0 8px;${words(WORDS.count)}">${reel.counter.label}: <b id="n" style="font-weight:400;display:inline-block;min-width:.5em">0</b></span></div>`
    : "";
  return `<!doctype html><meta charset="utf-8"><style>
${FONT_FACES}
* { box-sizing: border-box; }
:root { font-synthesis: none; }
html, body { margin: 0; overflow: hidden; background: #000; width: ${PICTURE.width}px; height: ${PICTURE.height}px; }
</style>
<script>/* tsx wraps named functions in this, "place" too. */ globalThis.__name = (f) => f;</script>
<img id="shot" style="position:absolute;inset:0;width:${PICTURE.width}px;height:${PICTURE.height}px">
<svg width="${PICTURE.width}" height="${PICTURE.height}" style="position:absolute;inset:0">
<g id="mark" opacity="0">${MARK}</g>
<g id="back" opacity="0" transform="translate(${PICTURE.width / 2} ${PICTURE.height / 2})">${BACK}</g></svg>
<img id="logo" data-keep="logo" data-over src="${LOGO.src}" style="position:absolute;left:${(PICTURE.width - LOGO_SIZE.width) / 2 + (reel.logoSide ? LOGO_SIZE.aside : 0)}px;top:${LOGO_SIZE.top}px;width:${LOGO_SIZE.width}px;opacity:0">
${counter}
${captions}
${endCard(store)}`;
}

/** What `place` is told: the overlay, the end card's parts, the mark's sway,
 * how the filmed frame closes in. */
export type Placed = Omit<Overlay, "shown" | "end"> & {
  parts: Record<Part, number>;
  sway: number;
  push: Push;
};

/** Runs in the page: puts one frame's overlay in its place. */
export function place(now: Placed) {
  const el = (id: string) => document.getElementById(id)!;
  document.querySelectorAll<HTMLElement>("[data-caption]").forEach((div, i) => {
    const k = now.captions[i];
    div.style.opacity = String(k);
    div.style.transform = `scale(${0.94 + 0.06 * k})`;
  });
  el("logo").style.opacity = String(now.logo);
  if (now.count) {
    el("n").textContent = String(now.count.n);
    el("n").style.transform = `scale(${1 + 0.45 * now.count.big})`;
    // Before the first there is nothing to count; the end card has no count.
    el("count").style.opacity = String(now.count.n ? 1 - now.parts.shade : 0);
  }
  if (now.mark) {
    el("mark").setAttribute("opacity", String(now.mark.alpha));
    el("mark").setAttribute(
      "transform",
      `translate(${now.mark.x} ${now.mark.y - 44 + now.sway})`,
    );
  }
  el("back").setAttribute("opacity", String(now.rewind * 0.95));
  const { x, y, scale } = now.push;
  el("shot").style.transformOrigin = `${x}px ${y}px`;
  el("shot").style.transform = scale === 1 ? "" : `scale(${scale})`;
  el("shot").style.filter = now.rewind ? "saturate(.45) brightness(.92)" : "";
  for (const [part, k] of Object.entries(now.parts)) {
    const div = document.querySelector<HTMLElement>(`[data-part="${part}"]`);
    if (!div) continue;
    div.style.opacity = String(k);
    if (part === "logo" || part === "free")
      div.style.transform = `scale(${0.92 + 0.08 * k})`;
  }
}
export const partNames = Object.keys(PARTS) as Part[];
