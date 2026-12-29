/**
 * The side of the torso from the front, on the viewer's right, in the body's
 * own art units: as the game draws it (TODAY_FIGURE and openTorso in
 * champion-redesign/plush). The film's own torsos have no line there
 * (engine/film-torsos.ts), so it can end where an arm grows out of it.
 */
import type { Point } from "../engine/arms";
import { curveAt } from "./polyline";

/** From under the neck to the armpit; and on to the hip. */
const SHOULDER = [
    { x: 100, y: 112 },
    { x: 120, y: 112 },
    { x: 127, y: 128 },
  ] as const,
  FLANK = [
    { x: 127, y: 128 },
    { x: 132, y: 141 },
    { x: 128, y: 154 },
  ] as const;
/** Along it, 0 to 1 the shoulder and on to 2 the flank: where the line round
 *  the belly ends in the film's torsos. */
const LINED = 1.55;
/** And how near the neck it goes: beside an arm that hangs or folds in it is gone
 *  at the armpit, so that arm is open to the chest, whatever a scarf covers; as
 *  a shoulder's own line it comes from under the chin (open-shoulder.ts). */
const ENDS = { armpit: 0.74, chin: 0.3 } as const;
export type UpTo = keyof typeof ENDS;
const at = (k: number): Point =>
  k < 1 ? curveAt(...SHOULDER, k) : curveAt(...FLANK, k - 1);
const STEPS = 60;
/** The side of a torso from the flank's line up to there. */
export const sideUpTo = (end: UpTo): Point[] =>
  Array.from({ length: STEPS + 1 }, (_, i) =>
    at(LINED + ((ENDS[end] - LINED) * i) / STEPS),
  );
/** The outline that is left to a torso: round the belly, from flank to flank. */
export const BELLY_LINE = (() => {
  const from = at(LINED),
    k = LINED - 1,
    by = {
      x: FLANK[1].x + (FLANK[2].x - FLANK[1].x) * k,
      y: FLANK[1].y + (FLANK[2].y - FLANK[1].y) * k,
    },
    two = (v: number) => +v.toFixed(2),
    left = (x: number) => two(200 - x);
  return `M${two(from.x)} ${two(from.y)}Q${two(by.x)} ${two(by.y)} 128 154Q122 168 100 168Q78 168 72 154Q${left(by.x)} ${two(by.y)} ${left(from.x)} ${two(from.y)}`;
})();
