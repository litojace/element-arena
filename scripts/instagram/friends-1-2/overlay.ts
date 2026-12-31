/** What lies over the film (plan.ts has the times): the title and logo, the
 * closing line, the end card. Bare words, cream with an ink edge. */
import { FONT_FACES } from "../../app-store/fonts";
import {
  LOGO,
  PARTS,
  endCard,
  partAt,
  type Part,
  type Store,
} from "./end-card";
import {
  CARD_IN,
  FPS,
  FROM,
  LINES,
  LOGO_UNTIL,
  PICTURE,
  PICTURES,
} from "./plan";

const INK = "#1b1530";
const CREAM = "#fff8e6";
/** Seconds a line takes to come and to go: nothing blinks. */
const FADE = 0.2;
/** Where each line stands; under the bodies, clear of the Reel's buttons. */
const PLACE = {
  place: { top: 1400, size: 96 },
  title: { top: 1440, size: 88 },
  ring: { top: 1440, size: 88 },
  left3: { top: 1440, size: 84 },
  left0: { top: 1440, size: 84 },
  // Between the two friends: over neither, and off the floor's number.
  close: { top: 925, size: 72 },
} satisfies Record<keyof typeof LINES, { top: number; size: number }>;
const TITLE_LOGO = { top: 1512, width: 190 };

const lettering = (size: number) =>
  `font:400 ${size}px/1.18 Anton;letter-spacing:.01em;color:${CREAM};-webkit-text-stroke:${Math.round(size * 0.15)}px ${INK};paint-order:stroke fill;text-shadow:0 5px 0 ${INK}`;

const words = (
  id: string,
  lines: readonly string[],
  at: { top: number; size: number },
) =>
  `<div data-line="${id}" style="position:absolute;left:0;right:0;top:${at.top}px;text-align:center;opacity:0;${lettering(at.size)}">${lines
    .map(
      (l) => `<span data-keep="${l}" style="display:inline-block">${l}</span>`,
    )
    .join("<br>")}</div>`;

export const overlayPage = (
  store: Store,
) => `<!doctype html><meta charset="utf-8"><style>
${FONT_FACES}
* { box-sizing: border-box; }
:root { font-synthesis: none; }
html, body { margin: 0; overflow: hidden; width: ${PICTURE.width}px; height: ${PICTURE.height}px; }
</style>
${(Object.keys(LINES) as (keyof typeof LINES)[])
  .map((id) => words(id, LINES[id].words, PLACE[id]))
  .join("\n")}
<img data-line="logo" data-keep="logo" src="${LOGO.src}" style="position:absolute;left:${(PICTURE.width - TITLE_LOGO.width) / 2}px;top:${TITLE_LOGO.top}px;width:${TITLE_LOGO.width}px;opacity:0">
${endCard(store)}`;

/** A picture: a frame of the film and its words. */
export const picturePage = (
  shot: string,
  lines: (typeof PICTURES)[keyof typeof PICTURES],
) => `<!doctype html><meta charset="utf-8"><style>
${FONT_FACES}
:root { font-synthesis: none; }
html, body { margin: 0; overflow: hidden; width: ${PICTURE.width}px; height: ${PICTURE.height}px; }
</style>
<img src="${shot}" style="position:absolute;inset:0;width:100%;height:100%">
${lines.map((l) => words("picture", [l.text], l).replace("opacity:0", "opacity:1")).join("\n")}`;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
/** Whole on the Reel's first frame, which is its picture in a feed. */
const between = (t: number, at: number, until: number) =>
  Math.min(at === 0 ? 1 : clamp((t - at) / FADE), clamp((until - t) / FADE));

/** How far in each thing is on a frame, 0 to 1. */
export function overlayAt(frame: number) {
  const t = frame / FPS;
  const lines = {
    logo: between(t, 0, LOGO_UNTIL),
    ...Object.fromEntries(
      Object.entries(LINES).map(([id, l]) => [id, between(t, l.at, l.until)]),
    ),
  };
  const parts = Object.fromEntries(
    (Object.keys(PARTS) as Part[]).map((p) => [
      p,
      partAt(p, t - (CARD_IN - FROM)),
    ]),
  ) as Record<Part, number>;
  return { lines, parts };
}

/** Runs in the page: shows one frame's overlay. */
export function show({ lines, parts }: ReturnType<typeof overlayAt>) {
  for (const [id, k] of Object.entries(lines))
    document.querySelector<HTMLElement>(`[data-line="${id}"]`)!.style.opacity =
      String(k);
  for (const [id, k] of Object.entries(parts)) {
    const div = document.querySelector<HTMLElement>(`[data-part="${id}"]`);
    if (!div) continue;
    div.style.opacity = String(k);
    // Apple's badge never moves.
    if (id === "logo" || id === "free")
      div.style.transform = `scale(${0.92 + 0.08 * k})`;
  }
}
