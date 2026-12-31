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
const TITLE = { top: 1150, size: 96 };
const CLOSE = { top: 1408, size: 66 };
const TITLE_LOGO = { top: 1420, width: 300 };

const lettering = (size: number) =>
  `font:400 ${size}px/1.18 Anton;letter-spacing:.01em;color:${CREAM};-webkit-text-stroke:${Math.round(size * 0.15)}px ${INK};paint-order:stroke fill;text-shadow:0 5px 0 ${INK}`;

const words = (id: string, lines: readonly string[], at: typeof TITLE) =>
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
${words("title", LINES.title.words, TITLE)}
<img data-line="logo" data-keep="logo" src="${LOGO.src}" style="position:absolute;left:${(PICTURE.width - TITLE_LOGO.width) / 2}px;top:${TITLE_LOGO.top}px;width:${TITLE_LOGO.width}px;opacity:0">
${words("close", LINES.close.words, CLOSE)}
${endCard(store)}`;

/** A picture: a frame of the film, its words, and the logo where there is one. */
export const picturePage = (
  shot: string,
  { lines, top, logo }: (typeof PICTURES)[keyof typeof PICTURES],
) => `<!doctype html><meta charset="utf-8"><style>
${FONT_FACES}
:root { font-synthesis: none; }
html, body { margin: 0; overflow: hidden; width: ${PICTURE.width}px; height: ${PICTURE.height}px; }
</style>
<img src="${shot}" style="position:absolute;inset:0;width:100%;height:100%">
<div style="position:absolute;left:0;right:0;top:${top}px;text-align:center">${lines
  .map(
    ({ text, size }) =>
      `<div style="${lettering(size)}"><span data-keep="${text}" style="display:inline-block">${text}</span></div>`,
  )
  .join("")}</div>
${logo ? `<img data-keep="logo" src="${LOGO.src}" style="position:absolute;left:${(PICTURE.width - 280) / 2}px;top:${logo}px;width:280px">` : ""}`;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
/** Whole on the Reel's first frame, which is its picture in a feed. */
const between = (t: number, at: number, until: number) =>
  Math.min(at === 0 ? 1 : clamp((t - at) / FADE), clamp((until - t) / FADE));

/** How far in each thing is on a frame, 0 to 1. */
export function overlayAt(frame: number) {
  const t = frame / FPS;
  const lines = {
    title: between(t, LINES.title.at, LINES.title.until),
    logo: between(t, 0, LOGO_UNTIL),
    close: between(t, LINES.close.at, LINES.close.until),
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
