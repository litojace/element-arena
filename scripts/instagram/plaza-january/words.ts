/**
 * What lies over the film: the opening (the film in a tilted window on
 * Poster's sunburst, the logo over it, the line under it; as our latest
 * Reels open), bare lines in cream with an ink edge, and the approved end
 * card (friends-1-2/end-card.ts).
 */
import { FONT_FACES } from "../../app-store/fonts";
import { token } from "../../tiktok/tokens";
import {
  LOGO,
  PARTS,
  endCard,
  partAt,
  type Part,
  type Store,
} from "../friends-1-2/end-card";
import type { Picture, Reel } from "./reels";
import { FPS, REEL } from "./view";

const INK = token("--ink");
const PAPER = token("--paper");
const BLUE = token("--pz-act");
/** Seconds the opening is read, and by when the window is the film. */
const HOLDS = 2;
export const GONE = 2.5;
/** Seconds a line takes to come and to go: nothing blinks. */
const FADE = 0.2;
const WINDOW = { x: 96, y: 480, width: 888, height: 900, tilt: -2.2 };
const LOGO_TOP = 275;
const LOGO_WIDTH = 300;

const lettering = (size: number) =>
  `font:400 ${size}px/1.2 Anton;letter-spacing:.01em;color:${PAPER};-webkit-text-stroke:${Math.round(size * 0.15)}px ${INK};paint-order:stroke fill;text-shadow:0 5px 0 ${INK}`;
const row = (text: string, size: number) =>
  `<span data-keep="${text}" style="display:inline-block;white-space:nowrap;${lettering(size)}">${text}</span>`;
const rows = (text: string[], top: number, size: number, attrs = "") =>
  `<div ${attrs} style="position:absolute;left:0;right:0;top:${top}px;text-align:center">${text.map((t) => row(t, size)).join("<br>")}</div>`;
const logo = (top: number, width: number, attrs = "") =>
  `<img ${attrs} data-keep="logo" src="${LOGO.src}" style="position:absolute;left:${(REEL.width - width) / 2}px;top:${top}px;width:${width}px">`;

const page = (body: string) => `<!doctype html><meta charset="utf-8"><style>
${FONT_FACES}
* { box-sizing: border-box; }
:root { font-synthesis: none; }
html, body { margin: 0; overflow: hidden; width: ${REEL.width}px; height: ${REEL.height}px; }
</style>${body}`;

const SUNBURST = `<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 900px, color-mix(in srgb, ${BLUE} 62%, ${INK}), color-mix(in srgb, ${BLUE} 30%, ${INK}) 1100px)"></div>
<div id="rays" style="position:absolute;left:-960px;top:-600px;width:3000px;height:3000px;background:repeating-conic-gradient(${PAPER}1f 0 22.5deg, transparent 0 45deg)"></div>`;

export const overlayPage = (reel: Reel, store: Store) =>
  page(`<div id="opening" style="position:absolute;inset:0;overflow:hidden">
${SUNBURST}
<div id="window" style="position:absolute;overflow:hidden;box-shadow:0 0 0 12px ${PAPER}, 0 0 0 19px ${INK}, 12px 34px 0 12px ${INK}80"><img id="shot" style="position:absolute;width:${REEL.width}px;height:${REEL.height}px;transform-origin:0 0"></div>
${logo(LOGO_TOP, LOGO_WIDTH, 'id="logo"')}
${rows(reel.opening.text, WINDOW.y + WINDOW.height + 50, 88, 'id="says"')}
</div>
${reel.lines.map((l) => rows(l.text, l.top, 96, 'class="line"')).join("\n")}
${endCard(store)}`);

/** A frame of the film with its line, as the cover or the story. */
export const picturePage = (shot: string, { lines }: Picture) =>
  page(
    `<img src="${shot}" style="position:absolute;inset:0;width:100%;height:100%">${lines.map((l) => rows([l.text], l.top, l.size)).join("\n")}`,
  );

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));

/** Where everything over the film is on frame `f`. */
export function overlayAt(reel: Reel, f: number) {
  const t = f / FPS,
    out = smooth((t - HOLDS) / (GONE - HOLDS));
  const at = (from: number, to: number) => from + (to - from) * out;
  const width = at(WINDOW.width, REEL.width),
    height = at(WINDOW.height, REEL.height),
    size = at(WINDOW.width / REEL.width, 1);
  return {
    opening:
      t < GONE
        ? {
            out,
            turn: t * 2.5,
            window: {
              left: at(WINDOW.x, 0),
              top: at(WINDOW.y, 0),
              width,
              height,
              radius: at(26, 0),
              tilt: at(WINDOW.tilt, 0),
            },
            shot: {
              size,
              top: height / 2 - at(reel.opening.focus, REEL.height / 2) * size,
            },
          }
        : null,
    lines: reel.lines.map((l) =>
      Math.min(clamp((t - l.at) / FADE), clamp((l.until - t) / FADE)),
    ),
    parts: (Object.keys(PARTS) as Part[]).map(
      (p) => [p, partAt(p, t - reel.card)] as const,
    ),
  };
}

/** Runs in the page: shows one frame's overlay. */
export function show({ opening, lines, parts }: ReturnType<typeof overlayAt>) {
  const one = (id: string) => document.getElementById(id)!;
  one("opening").style.display = opening ? "" : "none";
  if (opening) {
    const { out, turn, window: w, shot } = opening;
    one("rays").style.transform = `rotate(${turn}deg)`;
    one("logo").style.transform = `translateY(${-out * 700}px)`;
    one("says").style.transform = `translateY(${out * 760}px)`;
    Object.assign(one("window").style, {
      left: `${w.left}px`,
      top: `${w.top}px`,
      width: `${w.width}px`,
      height: `${w.height}px`,
      borderRadius: `${w.radius}px`,
      transform: `rotate(${w.tilt}deg)`,
    });
    one("shot").style.transform = `scale(${shot.size})`;
    one("shot").style.top = `${shot.top}px`;
  }
  document
    .querySelectorAll<HTMLElement>(".line")
    .forEach((el, i) => (el.style.opacity = String(lines[i])));
  for (const [id, k] of parts) {
    const el = document.querySelector<HTMLElement>(`[data-part="${id}"]`);
    if (!el) continue;
    el.style.opacity = String(k);
    // Apple's badge never moves.
    if (id === "logo" || id === "free")
      el.style.transform = `scale(${0.92 + 0.08 * k})`;
  }
}
