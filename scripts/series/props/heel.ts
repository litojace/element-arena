/** Where the back of a leg is its heel, on the outline of a body and its leg
 *  (leg.ts). In the body's own art units, from the hip's joint. */
import type { Point } from "../engine/arms";

/** The way out of a body that stands. */
export const DOWN: Point = { x: 0, y: 1 };
/** How far over its ankle the back of a leg is thigh and calf, no more its
 *  heel: from there up to there, the way out of its body. (Not along the leg:
 *  in a run an ankle comes beside its hip, and the thigh would be a heel.) */
const HEEL = { from: 1, to: 5 } as const;
/** Where that is, along that way from the hip. */
export function heelBegins(ankle: Point, out: Point = DOWN) {
  const atAnkle = ankle.x * out.x + ankle.y * out.y;
  return [atAnkle - HEEL.to, atAnkle - HEEL.from] as const;
}
