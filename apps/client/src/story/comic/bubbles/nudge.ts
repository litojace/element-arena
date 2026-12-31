/**
 * The last touch to a panel's bubbles: each, with the ones joined to it, is
 * moved a few px at a time while that makes the whole better, and one joined
 * to another is turned a little round it. The search (placement.ts) only
 * knows the places it kept; this finds the ones between.
 */
import type { Sliced } from "./in-slices";
import { apart, stepAt } from "./oval";
import type { PanelMap } from "./panel-map";
import {
  aloneCost,
  amongCost,
  judge,
  type Placement,
  type Start,
  type Way,
} from "./place-costs";
import { tailTimeOf, type Speech } from "./speech";
import { melts } from "./voices";

/** Px a move is, at 12 px letters: far first, then finely. */
const STEPS = [14, 5];
/** How far a joined bubble turns round the one before, radians, by step. */
const TURNS = [0.16, 0.06];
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

export function* nudged(
  start: Start,
  speeches: Speech[],
  map: PanelMap,
): Sliced<Placement> {
  const alone = ({ body, fit }: Way, i: number) =>
    aloneCost(
      body,
      fit,
      speeches[i],
      tailTimeOf(speeches[i], speeches[i + 1]),
      map,
    );
  /** What joining a line and breaking its words cost, wherever it goes. */
  const always = start.ways.map((way, i) => way.cost - alone(way, i));
  /** The start those ways make, their own costs known. */
  const startOf = (ways: readonly Way[]): Start => {
    const cost = ways.reduce((sum, way, i) => {
      const before = { ways: ways.slice(0, i), cost: 0 };
      return (
        sum + way.cost + amongCost(way.body, speeches[i], before, speeches)
      );
    }, 0);
    return { ways, cost };
  };
  /** The same ways with some bubbles moved. */
  const moved = (ways: readonly Way[], lines: number[], x: number, y: number) =>
    ways.map((way, i) => {
      if (!lines.includes(i)) return way;
      const { body } = way;
      const there = { ...way, body: { ...body, x: body.x + x, y: body.y + y } };
      return { ...there, cost: alone(there, i) + always[i] };
    });
  /** The same ways with a joined line, and those joined on after it, turned
   *  round the one before. (Over a shout it could come onto the words.) */
  const turned = (ways: readonly Way[], lines: number[], by: number) => {
    const { body } = ways[lines[0]];
    const before = ways[lines[0] - 1].body;
    const angle = Math.atan2(body.y - before.y, body.x - before.x) + by;
    const at = stepAt(before, body, angle, apart(before, body));
    return moved(ways, lines, at.x - body.x, at.y - body.y);
  };
  const turns = (i: number) =>
    speeches[i].follows && melts(speeches[i - 1].voice, speeches[i].voice);
  const groups = groupsOf(speeches);
  let ways = start.ways;
  let best = judge(startOf(ways), speeches, map);
  const keepBetter = (tried: Way[]) => {
    const next = startOf(tried);
    // (Its tails only add to that.)
    if (next.cost >= best.cost) return;
    const placed = judge(next, speeches, map);
    if (placed.cost >= best.cost - 0.01) return;
    best = placed;
    ways = tried;
  };
  for (const [fineness, step] of STEPS.entries()) {
    for (let round = 0; round < ROUNDS; round++) {
      const before = best.cost;
      for (const lines of groups) {
        const by = step * speeches[lines[0]].unit;
        for (const [x, y] of WAYS)
          keepBetter(moved(ways, lines, x * by, y * by));
        for (const [k, line] of lines.entries())
          if (k && turns(line))
            for (const turn of [TURNS[fineness], -TURNS[fineness]])
              keepBetter(turned(ways, lines.slice(k), turn));
        yield;
      }
      if (best.cost === before) break;
    }
  }
  return best;
}
