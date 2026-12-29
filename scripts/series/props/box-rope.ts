/** The two ropes round the box, from back to front over the lid and under its
 *  foot: round, as thick from every side, and standing out past its edges.
 *  And their bows. */
import { put, type Picture } from "../engine/paint";
import type { Point } from "../engine/perspective";
import { BOX, ROPE } from "./box-size";
import type { SeenBox, Spot3 } from "./box-view";

/** The middle of a rope is so far over the wood; under the foot the box sits
 *  on it. */
const OUT = 1.2,
  PRESSED = 0.3;
/** However steeply a rope goes away from us, its twists keep so far apart. */
const CLOSEST_TWISTS = 2.2;
const { tall, lid, deep, over } = BOX;

export type RopeRun =
  "front" | "back" | "foot" | "lidTop" | "lidFront" | "lidBack";
/** From where to where a rope runs on one side: up from the foot, and away. */
function runOf(run: RopeRun, up: number) {
  const near = -deep / 2 - OUT,
    edge = near - over,
    top = tall + lid + up + OUT,
    rim = tall + up;
  return (
    {
      front: [tall, near, 0, near],
      back: [tall, -near, 0, -near],
      foot: [-PRESSED, near, -PRESSED, -near],
      lidTop: [top, edge, top, -edge],
      lidFront: [top, edge, rim, edge],
      lidBack: [top, -edge, rim, -edge],
    } as const
  )[run];
}

/** One straight run of a rope as we see it. */
function runInView(seen: SeenBox, x: number, run: RopeRun, up: number) {
  const [y0, z0, y1, z1] = runOf(run, up);
  const spot = (k: number): Spot3 => [
    x,
    y0 + (y1 - y0) * k,
    z0 + (z1 - z0) * k,
  ];
  const from = seen.at(spot(0)),
    to = seen.at(spot(1)),
    shown = Math.hypot(to[0] - from[0], to[1] - from[1]),
    // Across it, whichever way we see it. (End on, any way is.)
    side: Point =
      shown > 0
        ? [(from[1] - to[1]) / shown, (to[0] - from[0]) / shown]
        : [1, 0];
  return {
    shown,
    long: Math.hypot(y1 - y0, z1 - z0),
    /** The piece from `a` to `b` of it, `wide` thick. */
    piece(a: number, b: number, wide: number) {
      const path = new Path2D();
      const rims = [a, b].map((k) => {
        const [x, y] = seen.at(spot(k)),
          half = (wide / 2) * seen.sizeAt(spot(k));
        return [1, -1].map(
          (way) =>
            [x + side[0] * half * way, y + side[1] * half * way] as const,
        );
      });
      path.moveTo(...rims[0][0]);
      path.lineTo(...rims[1][0]);
      path.lineTo(...rims[1][1]);
      path.lineTo(...rims[0][1]);
      path.closePath();
      return path;
    },
    /** Its round end, where it bends over an edge. */
    end(k: 0 | 1, wide: number) {
      const path = new Path2D(),
        [x, y] = k ? to : from;
      path.arc(x, y, (wide / 2) * seen.sizeAt(spot(k)), 0, Math.PI * 2);
      return path;
    },
  };
}
/** Which ends of a run bend over an edge of the box. (Under the lid's rim and
 *  on what the box stands on, they end flat.) */
const BENDS: Record<RopeRun, readonly (0 | 1)[]> = {
  front: [],
  back: [],
  foot: [0, 1],
  lidTop: [0, 1],
  lidFront: [],
  lidBack: [],
};

/** Both ropes along some sides of the box; `up`: how far the lid is lifted. */
export function drawRopes(
  c: CanvasRenderingContext2D,
  seen: SeenBox,
  runs: readonly RopeRun[],
  up = 0,
) {
  for (const x of ROPE.at) {
    const all = runs.map((run) => ({
      bends: BENDS[run],
      ...runInView(seen, x, run, up),
    }));
    // All of its line first, so that none crosses it where it bends.
    for (const [wide, color] of [
      [ROPE.lined, ROPE.line],
      [ROPE.wide, ROPE.rope],
    ] as const) {
      c.fillStyle = color;
      for (const { piece, end, bends } of all) {
        c.fill(piece(0, 1, wide));
        for (const k of bends) c.fill(end(k, wide));
      }
    }
    c.fillStyle = ROPE.dark;
    for (const { piece, long, shown } of all) {
      if (shown < CLOSEST_TWISTS) continue;
      const step = Math.max(ROPE.twist / long, CLOSEST_TWISTS / shown);
      for (let k = step / 2; k < 1; k += step)
        c.fill(piece(k, Math.min(1, k + step * ROPE.shade), ROPE.wide));
    }
  }
}

/** A bow leans back on the lid's edge by so much, and is so thick for its
 *  width that it is still a bow from the side. */
const BOW = { down: 7, leans: 0.42, thick: 0.5 } as const;
/** The bow of each rope, on the lid's near edge. */
export function drawBows(
  c: CanvasRenderingContext2D,
  seen: SeenBox,
  bow: Picture,
  up = 0,
) {
  const edge = -deep / 2 - over - 3,
    lean = [0, -Math.cos(BOW.leans), -Math.sin(BOW.leans)] as const;
  for (const x of ROPE.at) {
    const spot: Spot3 = [x, tall + lid - BOW.down + 2 + up, edge];
    const across = seen.way([1, 0, 0]),
      away = seen.way([0, 0, 1]),
      low = seen.way(lean),
      way = Math.sign(across[0] * away[0]) || 1,
      [left, top] = seen.at(spot),
      size = seen.sizeAt(spot);
    c.save();
    c.transform(
      size * (across[0] + way * BOW.thick * away[0]),
      size * (across[1] + way * BOW.thick * away[1]),
      size * low[0],
      size * low[1],
      left,
      top,
    );
    put(c, bow);
    c.restore();
  }
}
