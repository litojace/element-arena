import { CHAMPION_OUTLINE } from "../../art-outline";
import {
  alongSpine,
  mirroredPath,
  ribbon,
  smooth,
  swelling,
  taper,
  type Pt,
} from "../kit";
import type { Spine } from "./materials";

/**
 * The outline of an arm along its spine, and how it leaves the body. An arm at
 * the body's side (from the front and from behind) grows out of the shoulder:
 * its upper line comes from under the chin, its lower one from the armpit, and
 * between the two there is no line. An arm across the body (in profile) is open
 * at the shoulder: two lines that start on the body, below the head.
 */
export interface ArmShape {
  /** What is filled: closed, over the body's own line at the shoulder. */
  fill: string;
  /** Its line. */
  edge: string;
  /** What the line thins to nothing in at its ends, filled. */
  crease: string;
  /** An open shoulder: the height below which both of its lines have begun. */
  opens?: number;
}

/** A round end: how far past the last point, and how wide there. */
const ROUND = [
  [0.4, 0.88],
  [0.68, 0.58],
  [0.82, 0.16],
] as const;
/** That end, on one more length of spine. */
function ending(spine: Spine, at: 0 | 1): Spine {
  const [{ x, y, half, dx, dy }] = alongSpine(spine, 1, [at, at]);
  const way = at ? 1 : -1;
  return ROUND.map(([out, wide]) => [
    x + dx * out * half * way,
    y + dy * out * half * way,
    half * wide,
  ]);
}

/** Both edges of a ribbon, from the root to the tip: the upper, the lower. */
function edges(spine: Spine) {
  const last = spine.length - 1;
  const sides = ([1, -1] as const).map((way) =>
    spine.map(([x, y, half], i): Pt => {
      const [ax, ay] = spine[Math.max(0, i - 1)],
        [bx, by] = spine[Math.min(last, i + 1)],
        len = Math.hypot(bx - ax, by - ay) || 1;
      return [
        x + ((by - ay) / len) * half * way,
        y - ((bx - ax) / len) * half * way,
      ];
    }),
  );
  return sides as [Pt[], Pt[]];
}

/** Where the neck runs into the shoulder, under the chin (soft.ts, bodies). */
const NECK: Pt = [112.4, 113.4];
/** The body's side, top to bottom: past it an arm hangs free. */
const SIDE: readonly Pt[] = [
  [117.6, 114.6],
  [123.6, 119.6],
  [127, 128],
  [130.4, 141],
  [128, 154],
];
const sideAt = (y: number) => {
  const i = Math.max(
    1,
    SIDE.findIndex(([, below]) => below >= y),
  );
  const [[x0, y0], [x1, y1]] = [SIDE[i - 1], SIDE[i]];
  return y > 154 ? 128 : x0 + ((x1 - x0) * (y - y0)) / (y1 - y0);
};
/** The crease runs this far in from the body's side, or up to the armpit. */
const CREASE = { inside: 3.4, armpit: 13, runs: 6.4 };

/** An arm at the body's side, on the viewer's right. */
function grown(spine: Spine): ArmShape {
  const [root, bend, ...rest] = spine;
  const half = (i: 0 | 1 | 2) => (root[i] + bend[i]) / 2;
  const body: Spine = [root, [half(0), half(1), half(2)], bend, ...rest];
  const [upper, lower] = edges([...body, ...ending(spine, 1)]);
  // The lower edge, fine enough to find where it leaves the body.
  const under = alongSpine(spine, 41).map(
    ({ x, y, half: wide, dx, dy }): Pt => [x - dy * wide, y + dx * wide],
  );
  const start = Math.max(
    1,
    under.findIndex(
      ([x, y]) => x > sideAt(y) - CREASE.inside || y > root[1] + CREASE.armpit,
    ),
  );
  const foot = under[start];
  /** What of the lower edge is past the crease's foot. */
  const free = lower.filter((_, i) => {
    const along = i < 2 ? i / 2 : i - 1;
    return along > ((start + 2) / 40) * (spine.length - 1);
  });
  const outer = [NECK, ...upper.slice(1)];
  const line = [...outer, ...free.reverse(), foot];
  /** Back up the crease from its foot. */
  const inward: Pt[] = [foot];
  for (let i = start - 1, run = 0; i >= 0 && run < CREASE.runs; i--) {
    run += Math.hypot(
      under[i][0] - under[i + 1][0],
      under[i][1] - under[i + 1][1],
    );
    inward.push(under[i]);
  }
  return {
    fill: `${smooth(line, false)}L112 ${root[1] + 7}L110 113Z`,
    edge: smooth(line, false),
    crease: inward.length > 1 ? taper(inward, CHAMPION_OUTLINE) : "",
  };
}

/** How far along the arm each of its lines has its full weight. */
export type LineStarts = readonly [front: number, back: number];
const STARTS: LineStarts = [0.36, 0.3];
/** Steps an arm across the body is drawn in, and how long a line swells. */
const STEPS = 24,
  SWELLS = 9;
/** Both edges of an arm across the body, from its shoulder to its paw. */
const flowing = (spine: Spine) =>
  edges([...spine, ending(spine, 1)[0]]).map((side) =>
    alongSpine(
      side.slice(0, spine.length).map(([x, y]) => [x, y, 0] as const),
      STEPS + 1,
    ).map(({ x, y }): Pt => [x, y]),
  );
/**
 * One line of it from `start` on, and what it grows out of: from nothing, up
 * toward the shoulder, in a soft swell.
 */
function lineFrom(side: readonly Pt[], start: number) {
  const run = [side[start + 1], side[start]];
  let top = start;
  for (let long = 0; top > 0 && long < SWELLS; top--) {
    const [x, y] = side[top];
    long += Math.hypot(side[top - 1][0] - x, side[top - 1][1] - y);
    run.push(side[top - 1]);
  }
  return {
    whole: side.slice(top),
    line: side.slice(start),
    swell: swelling(run, CHAMPION_OUTLINE),
  };
}
/**
 * An arm across the body: open at the shoulder. Its color is the body's own
 * there, and its two lines start on the body, clear of the head and of each
 * other, each from nothing.
 */
function open(spine: Spine, [front, back]: LineStarts): ArmShape {
  const [behind, before] = flowing(spine);
  const [tipBehind, tipBefore] = edges(ending(spine, 1));
  const rear = lineFrom(behind, Math.round(back * STEPS)),
    fore = lineFrom(before, Math.round(front * STEPS));
  /** Down the back, round the paw and up the front. */
  const round = (from: readonly Pt[], to: readonly Pt[]) =>
    smooth([...from, ...tipBehind, ...[...to, ...tipBefore].reverse()], false);
  return {
    // Not past its lines' starts: the body's own line is close behind it.
    fill: `${round(rear.whole, fore.whole)}Z`,
    edge: round(rear.line, fore.line),
    crease: rear.swell + fore.swell,
    opens: Math.max(rear.whole[0][1], fore.whole[0][1]),
  };
}

const mirroredSpine = (spine: Spine): Spine =>
  spine.map(([x, y, half]) => [200 - x, y, half] as const);
/**
 * The shape of an arm at either side of the body, across it, or behind it (the
 * far one in profile: the body hides its root).
 */
export function armShape(
  spine: Spine,
  across: "across" | "behind" | null,
  starts = STARTS,
): ArmShape {
  if (across === "across") return open(spine, starts);
  if (across === "behind") {
    const d = ribbon([...spine, ...ending(spine, 1)]);
    return { fill: d, edge: d, crease: "" };
  }
  if (spine[0][0] >= 100) return grown(spine);
  const { fill, edge, crease } = grown(mirroredSpine(spine));
  return {
    fill: mirroredPath(fill),
    edge: mirroredPath(edge),
    crease: mirroredPath(crease),
  };
}
