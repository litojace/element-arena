/** Where the back of a leg is its heel, on the outline of a body and its leg
 *  (leg.ts). In the body's own art units, from the hip's joint. */
import type { Point } from "../engine/arms";

/** The way out of a body that stands. */
export const DOWN: Point = { x: 0, y: 1 };
/** How far under its ankle the back of a leg is its heel, no more its calf:
 *  from nothing there to all of it there, the way out of its body. Over that
 *  a leg inside its body has no edge to show: one drawn up under its belly
 *  has only its sole. (Not along the leg: in a run an ankle comes beside its
 *  hip, and the thigh would be a heel.) */
const HEEL = { from: 6, to: 11 } as const;
/** Where that is, along that way from the hip. */
export function heelBegins(ankle: Point, out: Point = DOWN) {
  const atAnkle = ankle.x * out.x + ankle.y * out.y;
  return [atAnkle + HEEL.from, atAnkle + HEEL.to] as const;
}

/** How far ahead of its ankle a foot is toes: from nothing there to all. */
const TOES = { from: 0, to: 4 } as const;
/** The way a foot points, one long, and where along it from the hip its toes
 *  are. They keep their edge however a leg is drawn up: with its ankle beside
 *  its hip they are behind the middle of that leg, and lost their line. */
export function toesBegin(ankle: Point, turn: number, toes: number) {
  const goes = Math.sign(toes),
    way = { x: Math.cos(turn) * goes, y: Math.sin(turn) * goes },
    atAnkle = ankle.x * way.x + ankle.y * way.y;
  return {
    way,
    span: [atAnkle + TOES.from, atAnkle + TOES.to] as const,
  };
}
