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
/** And how near the neck it goes: beside an arm that hangs or folds in it is gone
 *  at the armpit, so that arm is open to the chest, whatever a scarf covers; as
 *  a shoulder's own line it comes from under the chin (open-shoulder.ts). */
const ENDS = { armpit: 0.74, chin: 0.3 } as const;
export type UpTo = keyof typeof ENDS;
/** As high as theirs, on Cindrake's shorter curve. */
const ENDS_ON_SHORT: Record<UpTo, number> = { armpit: 0.54, chin: 0 };
const endOf = (who: Armed, end: UpTo) =>
  (who === "cindrake" ? ENDS_ON_SHORT : ENDS)[end];
const at = (who: Armed, k: number): Point =>
  k < 1 ? curveAt(...SHOULDER[who], k) : curveAt(...FLANK, k - 1);
const STEPS = 60;
/** The side of one's torso from the flank's line up to there. */
export const sideUpTo = (who: Armed, end: UpTo): Point[] =>
  Array.from({ length: STEPS + 1 }, (_, i) =>
    at(who, LINED + ((endOf(who, end) - LINED) * i) / STEPS),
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
