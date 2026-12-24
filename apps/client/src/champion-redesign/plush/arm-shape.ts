import { alongSpine, mirroredPath, smooth, type Pt } from "../kit";
import type { Spine } from "./materials";

/**
 * The outline of an arm along its spine, and how it leaves the body. An arm at
 * the body's side (from the front and from behind) grows out of the shoulder:
 * its upper line comes from under the chin, its lower one from the armpit, and
 * between the two there is no line. An arm across the body (in profile) has a
 * whole, round shoulder.
 */
export interface ArmShape {
  /** What is filled: closed, over the body's own line at the shoulder. */
  fill: string;
  /** Its line. */
  edge: string;
  /** The armpit's crease, thinner stroke by stroke: [path, width]. */
  crease: readonly (readonly [string, number])[];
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
const CREASE = { inside: 3.4, armpit: 13, runs: 5.4 };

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
  const inward = (length: number) => {
    const back: Pt[] = [foot];
    let run = 0;
    for (let i = start - 1; i >= 0 && run < length; i--) {
      run += Math.hypot(
        under[i][0] - under[i + 1][0],
        under[i][1] - under[i + 1][1],
      );
      back.push(under[i]);
    }
    return smooth(back, false);
  };
  return {
    fill: `${smooth(line, false)}L112 ${root[1] + 7}L110 113Z`,
    edge: smooth(line, false),
    crease: [
      [inward(CREASE.runs * 0.55), 1.5],
      [inward(CREASE.runs), 0.8],
    ],
  };
}

/** An arm across the body, its shoulder whole. */
function whole(spine: Spine): ArmShape {
  const [upper, lower] = edges([
    ...[...ending(spine, 0)].reverse(),
    ...spine,
    ...ending(spine, 1),
  ]);
  const d = smooth([...upper, ...lower.reverse()]);
  return { fill: d, edge: d, crease: [] };
}

const mirroredSpine = (spine: Spine): Spine =>
  spine.map(([x, y, half]) => [200 - x, y, half] as const);
/** The shape of an arm on either side of the body, or across it. */
export function armShape(spine: Spine, across: boolean): ArmShape {
  if (across) return whole(spine);
  if (spine[0][0] >= 100) return grown(spine);
  const { fill, edge, crease } = grown(mirroredSpine(spine));
  return {
    fill: mirroredPath(fill),
    edge: mirroredPath(edge),
    crease: crease.map(([d, width]) => [mirroredPath(d), width]),
  };
}
