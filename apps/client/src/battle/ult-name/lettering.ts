import { canvasDisplay } from "../../canvas-fonts";
import type { NamePalette } from "./palette";
import type { OrnamentPiece, Touch } from "./touches";

/**
 * An ultimate's name drawn as a title (docs/ultimate-moment.md, "The name's
 * lettering"): the same words four times, one on another, as an ink edge, a
 * solid shaded side, a cream face and a coloured foot cut in the element's
 * shape, with the element's ornament off each end. HTML words in the
 * theme's display face and inline drawings: nothing is loaded, and once
 * painted only transform and opacity move (themes/poster/ult-callout.css,
 * which holds the same sizes).
 */

/** The letters' size (world px) and the longest a name may run: longer
 * ones are set smaller, so the name always fits the view. */
export const NAME_FONT_PX = 46;
export const NAME_MAX_WIDTH = 400;
/** The ink's edge outside the letters, and how deep their side goes. */
const EDGE_PX = 4.5;
const DEPTH_PX = 4;
/** The title's tilt once landed (degrees): level, over a level plate. */
const TITLE_TILT_DEG = 0;
const RISE = Math.sin((Math.abs(TITLE_TILT_DEG) * Math.PI) / 180);
/** ult-callout.css: the letters' spacing and the space's. */
const LETTER_SPACING_PX = 1;
const WORD_SPACING_PX = -5;
/** Both ornaments: their drawn size and their lean outward. */
const ORNAMENT_SCALE = 0.84;
const ORNAMENT_LEAN_DEG = 14;
/** How far an ornament reaches past the name, each side. */
export const reachOf = (touch: Touch) => 50 + (touch.air ?? 0);

/** Chinese, Japanese or Korean words: dense strokes, set upright. */
const DENSE = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;
export const isDense = (text: string) => DENSE.test(text);

/** Where a name's ink is, in world px, for a line whose middle is y = 0. */
export interface NameMetrics {
  text: string;
  fontPx: number;
  width: number;
  /** The letters' own top and foot, marks included. */
  top: number;
  bottom: number;
  /** The whole title's height: ink, side and its rise. */
  height: number;
}

let measurer: CanvasRenderingContext2D | null | undefined;
/** Measured on a canvas, never from the page's layout. */
export function measureName(name: string): NameMetrics {
  const text = name.toUpperCase();
  measurer ??= document.createElement("canvas").getContext("2d");
  let fontPx = NAME_FONT_PX;
  const at = (px: number) => {
    const spaces =
      ([...text].length * LETTER_SPACING_PX +
        (text.split(" ").length - 1) * WORD_SPACING_PX) *
      (px / NAME_FONT_PX);
    if (!measurer)
      return { width: text.length * px * 0.45, top: -px / 2, bottom: px / 2 };
    measurer.font = `400 ${px}px ${canvasDisplay()}`;
    const m = measurer.measureText(text);
    // The line box centres the font's own height on y = 0.
    const baseline = (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
    return {
      width: m.width + spaces,
      top: baseline - m.actualBoundingBoxAscent,
      bottom: baseline + m.actualBoundingBoxDescent,
    };
  };
  let m = at(fontPx);
  if (m.width > NAME_MAX_WIDTH) {
    fontPx = (fontPx * NAME_MAX_WIDTH) / m.width;
    m = at(fontPx);
  }
  return {
    text,
    fontPx,
    ...m,
    height: m.bottom - m.top + 2 * EDGE_PX + DEPTH_PX + m.width * RISE,
  };
}

const n = (v: number) => String(Math.round(v * 100) / 100);

/** The foot's shape: the touch's cut along the name, `tall` times its own
 * height, over everything below `y`. */
export function footPath(
  cut: Touch["cut"],
  width: number,
  y: number,
  foot: number,
  tall = 1,
) {
  const from = -cut.period;
  let d = `M${n(from)} ${n(y)}`;
  for (let x = from; x < width + cut.period; x += cut.period)
    for (const step of cut.steps)
      d +=
        (step.length === 2 ? "L" : "C") +
        step.map((v, i) => n(i % 2 ? y - v * tall : x + v)).join(" ");
  return `${d}V${n(foot)}H${n(from)}Z`;
}

const piece = (p: OrnamentPiece, ink: boolean) => {
  const className = ink ? "is-ink" : `is-${p.tone}`;
  return p.line
    ? `<path class="${className} is-line" d="${p.d}" style="stroke-width:${p.line + (ink ? 6 : 0)}px"/>`
    : `<path class="${className}" d="${p.d}"/>`;
};

/** An ornament standing on (x, y), `scale` its drawn size, leaning `lean`°. */
function ornament(
  touch: Touch,
  side: "start" | "end",
  x: number,
  y: number,
  scale: number,
  lean: number,
) {
  const flip = side === "start" ? "translate(40 0) scale(-1 1)" : "";
  return (
    `<svg class="ult-callout-ornament is-${side}" viewBox="-20 -20 80 80" style="left:${n(x - 40 * scale)}px;top:${n(y - 62 * scale)}px;width:${n(80 * scale)}px;height:${n(80 * scale)}px">` +
    `<g transform="rotate(${lean} 20 42) ${flip}">` +
    touch.ornament.map((p) => piece(p, true)).join("") +
    touch.ornament.map((p) => piece(p, false)).join("") +
    `</g></svg>`
  );
}

/** The title, its ink's middle on the returned box's top left corner. */
export function buildName(
  m: NameMetrics,
  touch: Touch,
  palette: NamePalette,
  ornaments: boolean,
) {
  const dense = isDense(m.text),
    k = m.fontPx / NAME_FONT_PX,
    ink = m.bottom - m.top,
    // The words' line box, wide enough that nothing of it is cut.
    line = 2 * (Math.max(-m.top, m.bottom) + EDGE_PX + DEPTH_PX);
  const title = document.createElement("div");
  title.className = "ult-callout-title";
  const middle = (m.top + m.bottom + DEPTH_PX) / 2;
  title.style.rotate = `${TITLE_TILT_DEG}deg`;
  title.style.left = `${n(-m.width / 2)}px`;
  title.style.top = `${n(-line / 2 - middle)}px`;
  title.style.width = `${n(m.width)}px`;
  title.style.height = `${n(line)}px`;
  title.style.fontSize = `${n(m.fontPx)}px`;
  title.style.lineHeight = `${n(line)}px`;
  for (const [tone, color] of Object.entries(palette))
    title.style.setProperty(`--ult-${tone}`, color);
  const letterFoot = line / 2 + m.bottom,
    capHeight = Math.min(ink, m.fontPx * 0.9);
  title.innerHTML =
    (ornaments
      ? ornament(
          touch,
          "start",
          -(13 + (touch.air ?? 0)) * k,
          letterFoot - capHeight * 0.34,
          ORNAMENT_SCALE * k,
          -ORNAMENT_LEAN_DEG,
        ) +
        ornament(
          touch,
          "end",
          m.width + (18 + (touch.air ?? 0)) * k,
          letterFoot - capHeight * 0.34,
          ORNAMENT_SCALE * k,
          ORNAMENT_LEAN_DEG,
        )
      : "") +
    `<div class="ult-callout-words${dense ? " is-dense" : ""}"><b class="ult-callout-ink"></b><b class="ult-callout-side"></b><b class="ult-callout-name"></b><b class="ult-callout-foot"></b></div>`;
  title.querySelectorAll("b").forEach((b) => (b.textContent = m.text));
  title.querySelector<HTMLElement>(".ult-callout-foot")!.style.clipPath =
    `path("${footPath(touch.cut, m.width, letterFoot - capHeight * 0.36, line + 4, (dense ? 0.5 : 1) * k)}")`;
  return title;
}
