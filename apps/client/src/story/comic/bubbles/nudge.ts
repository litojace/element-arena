/**
 * The last touch to a panel's bubbles: each, with the ones joined to it, is
 * moved a few px at a time while that makes the whole better. The search
 * (placement.ts) only knows the places it kept; this finds the ones between.
 */
import type { PanelMap } from "./panel-map";
import {
  aloneCost,
  amongCost,
  judge,
  type Placement,
  type Start,
  type Way,
} from "./place-costs";
import type { Speech } from "./speech";

/** Px a move is, at 12 px letters: far first, then finely. */
const STEPS = [14, 5];
/** Most times each bubble is gone over at one step. */
const ROUNDS = 4;
const WAYS = [
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0],
  [-0.7, -0.7],
  [0.7, -0.7],
  [-0.7, 0.7],
  [0.7, 0.7],
];

/** The lines each bubble moves with: itself and those that carry it on. */
function groupsOf(speeches: readonly Speech[]) {
  const groups: number[][] = [];
  speeches.forEach((speech, i) => {
    if (speech.follows && groups.length) groups.at(-1)!.push(i);
    else groups.push([i]);
  });
  return groups;
}

export function nudged(
  start: Start,
  speeches: Speech[],
  map: PanelMap,
): Placement {
  const alone = ({ body, fit }: Way, i: number) =>
    aloneCost(body, fit, speeches[i], !speeches[i + 1]?.follows, map);
  /** What joining a line and breaking its words cost, wherever it goes. */
  const always = start.ways.map((way, i) => way.cost - alone(way, i));
  /** The start's cost and look, its bubbles' own costs known. */
  const weigh = (ways: readonly Way[]) => {
    const cost = ways.reduce((sum, way, i) => {
      const before = { ways: ways.slice(0, i), cost: 0 };
      return (
        sum + way.cost + amongCost(way.body, speeches[i], before, speeches)
      );
    }, 0);
    return judge({ ways, cost }, speeches, map);
  };
  /** The same ways with some bubbles moved. */
  const moved = (ways: readonly Way[], lines: number[], x: number, y: number) =>
    ways.map((way, i) => {
      if (!lines.includes(i)) return way;
      const { body } = way;
      const there = { ...way, body: { ...body, x: body.x + x, y: body.y + y } };
      return { ...there, cost: alone(there, i) + always[i] };
    });
  const groups = groupsOf(speeches);
  let ways = start.ways;
  let best = weigh(ways);
  for (const step of STEPS)
    for (let round = 0; round < ROUNDS; round++) {
      const before = best.cost;
      for (const lines of groups) {
        const by = step * speeches[lines[0]].unit;
        for (const [x, y] of WAYS) {
          const tried = moved(ways, lines, x * by, y * by);
          const placed = weigh(tried);
          if (placed.cost >= best.cost - 0.01) continue;
          best = placed;
          ways = tried;
        }
      }
      if (best.cost === before) break;
    }
  return best;
}
