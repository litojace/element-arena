/**
 * The side of the torso from the front, on the viewer's right, in the body's
 * own art units: as the game draws it (TODAY_FIGURE and openTorso in
 * champion-redesign/plush). The film's own torsos have no line there
 * (engine/film-torsos.ts), so it can end where an arm grows out of it.
 */
import type { Point } from "../engine/arms";
import type { Armed } from "../engine/resting";
import { curveAt } from "./polyline";

type Curve = readonly [Point, Point, Point];
/** From under the neck to the armpit; and on to the hip. */
const ROUND: Curve = [
    { x: 100, y: 112 },
    { x: 120, y: 112 },
    { x: 127, y: 128 },
  ],
  FLANK: Curve = [
    { x: 127, y: 128 },
    { x: 132, y: 141 },
    { x: 128, y: 154 },
  ];
/** Cindrake's slopes from a neck of its own (NECKED in plush/soft.ts). */
const SHOULDER: Record<Armed, Curve> = {
  voltkit: ROUND,
  pyranda: ROUND,
  mossloth: ROUND,
  cindrake: [{ x: 117.6, y: 114.6 }, { x: 123.6, y: 119.6 }, ROUND[2]],
  coilemur: ROUND,
};
/** Along it, 0 to 1 the shoulder and on to 2 the flank: where the line round
 *  the belly ends in the film's torsos. */
const LINED = 1.55;
/** And how near the neck it may go: gone well before the chin; under a scarf
 *  on to under the chin, so no end of it shows as its head nods. */
const TIP: Record<Armed, number> = {
  voltkit: 0.3,
  pyranda: 0.74,
  mossloth: 0.74,
  // (As high as theirs, on a shorter curve.)
  cindrake: 0.54,
  coilemur: 0.74,
};
const at = (who: Armed, k: number): Point =>
  k < 1 ? curveAt(...SHOULDER[who], k) : curveAt(...FLANK, k - 1);
const STEPS = 60;
/** The side of one of them from the flank's line up to where it is gone. */
export const sideOf = (who: Armed): Point[] =>
  Array.from({ length: STEPS + 1 }, (_, i) =>
    at(who, LINED + ((TIP[who] - LINED) * i) / STEPS),
  );
/** The outline that is left to a torso: round the belly, from flank to flank. */
export const BELLY_LINE = (() => {
  const from = curveAt(...FLANK, LINED - 1),
    k = LINED - 1,
    by = {
      x: FLANK[1].x + (FLANK[2].x - FLANK[1].x) * k,
      y: FLANK[1].y + (FLANK[2].y - FLANK[1].y) * k,
    },
    two = (v: number) => +v.toFixed(2),
    left = (x: number) => two(200 - x);
  return `M${two(from.x)} ${two(from.y)}Q${two(by.x)} ${two(by.y)} 128 154Q122 168 100 168Q78 168 72 154Q${left(by.x)} ${two(by.y)} ${left(from.x)} ${two(from.y)}`;
})();
