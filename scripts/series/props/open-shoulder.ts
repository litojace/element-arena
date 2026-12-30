/**
 * Where an arm grows out of its own torso from the front, reaching forward. The
 * shoulder is the body's own outer corner: the torso's line comes down from the
 * neck, goes round the shoulder and on as the arm's upper edge, one line with
 * no second one beside it. The lower edge begins at the armpit, part way down
 * the chest, from nothing. The same on both sides, whatever the elbow does. In
 * the body's own art units, its shoulder at (0, 0).
 */
import type { Point } from "../engine/arms";
import { clamp } from "../engine/time";
import { bendsTo, edgeOf, roundPaw, type Jointed } from "./arm-outline";
import { crossingOf, isWithin, easedInto, runOf, toward } from "./polyline";

/** The torso's line goes over into the arm's from so far down its side, as a
 *  share of that from the neck to its flank, to so far down the arm. */
const LEAVES = 0.2,
  JOINS = 9;
/** The armpit is so far down the arm from its joint; the line from there comes
 *  from nothing over so long, but where it comes out of the torso's own. */
const ARMPIT = 6,
  THINS = 7;
/** So much of the torso's own line must be seen under an arm that comes out of
 *  it, or that arm's line would begin as a stump. */
const SEEN = 5;
/** Its fur goes on so far behind its joint, on the torso. */
const ROOT = 2;

export interface OpenShoulder {
  /** One line from under the chin over the shoulder to the paw. */
  over: Point[];
  /** From the armpit to the paw, and how long it grows. */
  under: Point[];
  thins: number;
  /** All of the arm, from where it leaves that line. */
  shape: Point[];
  /** What of the torso's side is outside it. */
  flank: Point[][];
}
/** `torso` is that side of it from its flank up (torso-edge.ts); `out` is 1 for
 *  the arm on the viewer's right; `isSeen` tells what a lid before that torso
 *  leaves of it. */
export function openShoulder(
  arm: Jointed,
  torso: readonly Point[],
  out: 1 | -1,
  isSeen: (at: Point) => boolean = () => true,
): OpenShoulder {
  const outside = bendsTo(arm) === out,
    [upper, lower] = outside
      ? (["outer", "inner"] as const)
      : (["inner", "outer"] as const),
    down = [...torso].reverse(),
    leaves = shareOf(down, LEAVES),
    neck = down.slice(0, leaves + 1),
    edge = edgeOf(arm, upper, -JOINS),
    round = easedInto(
      { at: neck[leaves], way: toward(neck[leaves - 1], neck[leaves]) },
      { at: edge[0], way: toward(edge[0], edge[1]) },
    ),
    shoulder = [...round, ...edge.slice(1)],
    paw = roundPaw(arm);
  const pit = edgeOf(arm, lower, -ARMPIT),
    comesOut = crossingOf(pit, torso, "last"),
    under = comesOut ? [comesOut.at, ...pit.slice(comesOut.next)] : pit,
    from = comesOut ? runOf(pit)[comesOut.next] : 0,
    shape = [
      ...shoulder,
      ...(outside ? [...paw].reverse() : paw),
      ...edgeOf(arm, lower, ROOT).reverse(),
    ],
    flank = stretches(down.slice(leaves), (at) => !isWithin(at, shape)),
    // (Out of that line it comes as it is; where a lid hides that, from nothing.)
    grown =
      comesOut && isSeen({ x: comesOut.at.x, y: comesOut.at.y + SEEN })
        ? from
        : 0;
  return {
    over: [...neck, ...shoulder.slice(1)],
    under,
    thins: THINS * (1 - clamp(grown / THINS)),
    ...{ shape, flank },
  };
}
/** The first of its points that is that share along it. */
function shareOf(line: readonly Point[], share: number) {
  const run = runOf(line);
  return Math.max(
    1,
    run.findIndex((at) => at >= run[run.length - 1] * share),
  );
}
/** The stretches of a line whose points are all so. */
function stretches(line: readonly Point[], so: (at: Point) => boolean) {
  const found: Point[][] = [];
  let was = false;
  for (const at of line) {
    const is = so(at);
    if (is && !was) found.push([]);
    if (is) found.at(-1)!.push(at);
    was = is;
  }
  return found.filter((it) => it.length > 1);
}
