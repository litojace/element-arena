/**
 * Where a forearm folds in before its own torso, from the front: the one line
 * inside that arm. It comes from nothing under the chin or the scarf, goes down
 * the torso's side, turns softly in the crook and runs on as the forearm's
 * inner edge. In the arm's own units, its shoulder at (0, 0).
 */
import type { Point } from "../engine/arms";
import { foreEdge, type Jointed } from "./arm-outline";
import { add, dot, roundInto, runOf, toward } from "./polyline";

/** How round it is, against half the arm's thickness: a third of the whole. */
const CREASE = 0.67;
/** At most so much of the side above it, and of the forearm, is in the turn. */
const OF_SIDE = 0.6,
  OF_FOREARM = 0.45;
/** So far it runs on along the forearm's own edge, for no gap between them;
 *  and so deep the arm's pieces lie over each other, for no seam. */
const OVERLAPS = 3;
/** So long it takes to its full weight, at most. */
const THINS = 11;

export interface Crook {
  /** The line, from nothing on, and how long it grows. */
  line: Point[];
  thins: number;
  /** What the turn cuts off the torso's corner: the arm's fur. */
  corner: Point[];
  /** What the torso's side and the two bones have between them, under it. */
  web: Point[];
  /** How far from the elbow the forearm's own edge goes on. */
  joins: number;
  /** The torso's side from its flank up to under that forearm. */
  below: Point[];
}
/** `side` is the torso's from its flank up (torso-edge.ts). */
export function crookOf(arm: Jointed, side: readonly Point[]): Crook {
  const edge = foreEdge(arm, "inner"),
    past = (at: Point) => dot(add(at, arm.elbow, -1), edge.out) - arm.half,
    // From its end down, the points clear of the forearm.
    covered = [...side].reverse().findIndex((at) => past(at) < 0),
    clearFrom = covered < 0 ? side.length : covered,
    under = Math.max(1, side.length - clearFrom);
  if (under >= side.length - 1)
    throw new Error(
      `${JSON.stringify(arm)}: its forearm covers the torso's whole side: turn it out more`,
    );
  const above = side.slice(under),
    run = runOf(above),
    long = run[run.length - 1],
    meets = dot(add(above[0], arm.elbow, -1), edge.way),
    up = toward(above[0], above[Math.min(above.length - 1, 6)]),
    fold = Math.acos(Math.max(-1, Math.min(1, dot(up, edge.way)))),
    // (`fold` is the corner's own angle: the sharper, the longer the turn.)
    turn = (arm.half * CREASE) / Math.tan(Math.max(0.3, fold) / 2) + 1.5,
    leaves = run.findIndex((at) => at >= Math.min(turn, long * OF_SIDE)),
    joins = Math.max(0, meets) + Math.min(turn, edge.long * OF_FOREARM);
  const from = above[leaves],
    round = roundInto(
      { at: from, way: toward(above[leaves + 1] ?? from, above[leaves - 1]) },
      { at: edge.at(joins), way: toward(edge.at(joins), edge.at(joins + 0.2)) },
    ),
    line = [
      ...above.slice(leaves).reverse(),
      ...round.slice(1),
      edge.at(joins + OVERLAPS / 2),
      edge.at(joins + OVERLAPS),
    ],
    deep = (at: Point) => add(at, edge.out, -OVERLAPS),
    // Off the torso, the way the forearm does not go.
    square = { x: -up.y, y: up.x },
    off = dot(square, edge.way) > 0 ? -1 : 1,
    outside = (at: Point) => add(at, square, off * (OVERLAPS / 2)),
    downSide = runOf(side);
  return {
    line,
    thins: Math.min(THINS, runOf(line).at(-1)! * 0.8),
    corner: [
      from,
      ...above
        .slice(0, leaves + 1)
        .reverse()
        .map(outside),
      deep(edge.at(meets)),
      deep(edge.at(joins)),
      ...round.reverse(),
    ],
    web: [arm.shoulder, from, above[0], edge.at(joins), deep(arm.elbow)],
    joins,
    // (Its blunt end stays under that forearm.)
    below: side.filter(
      (_, i) => i < 2 || downSide[i] < downSide[under] - OVERLAPS,
    ),
  };
}
