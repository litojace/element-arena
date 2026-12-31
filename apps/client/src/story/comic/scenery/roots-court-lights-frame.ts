/**
 * What wakes in the root court as the eight notes are sung (docs/story/
 * finale.md, "T4", "T5"): one part of the hall for each, near its Keeper,
 * clockwise with the ring; the eighth is the whole hall. Shared by the
 * painter of their light (paint/roots-court-lights.ts) and the battle that
 * shows it (story/court/court-lights.ts).
 */
import type { Rect } from "@arena/shared";

/** A light over a part of the hall: its middle and its reach (world px). */
interface Reach {
  x: number;
  y: number;
  rx: number;
  ry: number;
}
/** The notes' parts, DO to TI, then the whole hall. */
const PARTS: readonly Reach[] = [
  // The far root, behind Cragmuff.
  { x: 800, y: -30, rx: 340, ry: 115 },
  // The right arch and the root under it, past Tidelotl.
  { x: 1450, y: -120, rx: 270, ry: 250 },
  // The root that comes down behind Inkpurr.
  { x: 1650, y: 330, rx: 190, ry: 340 },
  // The near root's right half, under Snoozaku.
  { x: 1330, y: 945, rx: 360, ry: 150 },
  // Its left half, under Prismell.
  { x: 260, y: 940, rx: 360, ry: 150 },
  // The Long Root, behind Lumiwick.
  { x: 80, y: 470, rx: 400, ry: 150 },
  // The left arch and the root under it, past the twins.
  { x: 330, y: -120, rx: 270, ry: 250 },
  { x: 800, y: 400, rx: 1500, ry: 800 },
];
/** Sheet pixels per world px: soft light needs few. */
const DENSITY = { part: 0.5, hall: 0.25 };
/** Between two on the sheet, so neither bleeds into the other. */
const GAP = 2;

export interface CourtLight {
  /** What it lies over (world px). */
  at: Rect;
  /** Where it is on the sheet (px). */
  on: Rect;
}
export const COURT_LIGHTS: readonly CourtLight[] = PARTS.reduce<CourtLight[]>(
  (done, { x, y, rx, ry }, i) => {
    const k = i === PARTS.length - 1 ? DENSITY.hall : DENSITY.part;
    const last = done.at(-1);
    return [
      ...done,
      {
        at: { x: x - rx, y: y - ry, w: rx * 2, h: ry * 2 },
        on: {
          x: last ? last.on.x + last.on.w + GAP : 0,
          y: 0,
          w: Math.round(rx * 2 * k),
          h: Math.round(ry * 2 * k),
        },
      },
    ];
  },
  [],
);
/** Which is the whole hall: the eighth. */
export const WHOLE_HALL = COURT_LIGHTS.length - 1;
export const LIGHT_SHEET = {
  w: Math.max(...COURT_LIGHTS.map(({ on }) => on.x + on.w)),
  h: Math.max(...COURT_LIGHTS.map(({ on }) => on.h)),
};
