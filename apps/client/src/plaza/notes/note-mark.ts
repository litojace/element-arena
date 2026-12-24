/**
 * The Keepers' note, drawn once for everywhere it is seen
 * (docs/keeper-notes.md, "What you see"): an engraver's eighth note, its
 * leaning oval head enamelled in its Keeper's element, in the Plaza's thin
 * warm pen. Here are its lines, round the head's middle at 0, 0; the Plaza's
 * canvas paints them in note-glyphs.ts, and `noteMarkSvg` is the same note
 * as markup, for the prizes (story/notes/prize.ts) and any other page.
 */
import { mixHex } from "../../champion-markings";

/** The Plaza's warm brown pen (INK_WARM, plaza/paint/brush.ts). */
export const NOTE_PEN = "#342014";

export const NOTE_MARK = {
  /** The oval head, and the width of its edge. */
  head: "M-11.61 4.64A12.5 9.2 -21.77 1 1 11.61 -4.64A12.5 9.2 -21.77 1 1 -11.61 4.64Z",
  edge: 1.5,
  /** The stem, thicker at its foot, and a flag that swells and curls in. */
  stem: "M9.51 -3.64L9.91 -40.64C12.31 -32.64 23.71 -29.14 20.11 -15.64C20.71 -24.64 15.21 -27.04 11.61 -28.64L11.91 -3.64Z",
  /** The light along the head's upper edge. */
  shine: "M-9.46 1.12A9.9 6.7 -21.77 0 1 3.95 -7.13",
  shineWidth: 1.7,
  /** Which way the enamel's light falls: from here to there. */
  light: { x: -3, y: -9.2, toX: 3, toY: 9.2 },
} as const;

const channels = (color: string) =>
  [1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16));
/** How pale a color is, 0..1: from a mid tone up to nearly cream. */
const paleness = (color: string) =>
  Math.min(1, Math.max(0, (Math.min(...channels(color)) - 128) / 40));
/** Laid over itself, as a second wash: deeper, in its own hue. */
const twice = (color: string) =>
  `#${channels(color)
    .map((v) => Math.round((v * v) / 255))
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("")}`;
/**
 * A note's color on the side the light doesn't reach, `depth` (0..1) of the
 * pen in it. A pale one (SOL's, Light) deepens in its own hue first, or it
 * would be lost on the Plaza's pale paving and pass for plain water.
 */
export const shadeOf = (color: string, depth: number) =>
  mixHex(mixHex(color, twice(color), paleness(color)), NOTE_PEN, depth);

/** The enamel, turned to the sun overhead: how far down, and its tone. */
export const enamel = (color: string) =>
  [
    [0, mixHex(color, "#ffffff", 0.42)],
    [0.38, color],
    [1, shadeOf(color, 0.3)],
  ] as const;

let drawn = 0;
/**
 * The note as markup, its color from the shared scale (never a player's).
 * A cream edge keeps its brown stem to be read on ink panels.
 */
export function noteMarkSvg(color: string) {
  const { head, edge, stem, shine, shineWidth, light: l } = NOTE_MARK,
    id = `note-enamel-${++drawn}`,
    stops = enamel(color)
      .map(([at, tone]) => `<stop offset="${at}" stop-color="${tone}"/>`)
      .join("");
  return `<svg viewBox="-15 -44 40 56" aria-hidden="true"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${l.x}" y1="${l.y}" x2="${l.toX}" y2="${l.toY}">${stops}</linearGradient></defs><path d="${stem}${head}" fill="var(--paper)" stroke="var(--paper)" stroke-width="4.4" stroke-linejoin="round"/><path d="${stem}" fill="${NOTE_PEN}"/><path d="${head}" fill="url(#${id})" stroke="${NOTE_PEN}" stroke-width="${edge}"/><path d="${shine}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="${shineWidth}" stroke-linecap="round"/></svg>`;
}
