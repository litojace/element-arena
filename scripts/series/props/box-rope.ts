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

/** Both ropes along one side of the box; `up`: how far the lid is lifted. */
export function drawRopes(
  c: CanvasRenderingContext2D,
  seen: SeenBox,
  run: RopeRun,
  up = 0,
) {
  const [y0, z0, y1, z1] = runOf(run, up),
    long = Math.hypot(y1 - y0, z1 - z0);
  for (const x of ROPE.at) {
    const at = (k: number): Spot3 => [
      x,
      y0 + (y1 - y0) * k,
      z0 + (z1 - z0) * k,
    ];
    const from = seen.at(at(0)),
      to = seen.at(at(1)),
      shown = Math.hypot(to[0] - from[0], to[1] - from[1]);
    // (Seen end on, there is nothing of it but its end.)
    if (shown < 0.5) continue;
    const side: Point = [(from[1] - to[1]) / shown, (to[0] - from[0]) / shown];
    /** A piece of it, `wide` across whichever way we see it. */
    const piece = (a: number, b: number, wide: number, color: string) => {
      c.beginPath();
      const ends = [a, b].map((k) => ({
        at: seen.at(at(k)),
        half: (wide / 2) * seen.sizeAt(at(k)),
      }));
      const rim = (end: (typeof ends)[number], way: number) =>
        [
          end.at[0] + side[0] * end.half * way,
          end.at[1] + side[1] * end.half * way,
        ] as const;
      c.moveTo(...rim(ends[0], 1));
      c.lineTo(...rim(ends[1], 1));
      c.lineTo(...rim(ends[1], -1));
      c.lineTo(...rim(ends[0], -1));
      c.closePath();
      c.fillStyle = color;
      c.fill();
    };
    piece(0, 1, ROPE.lined, ROPE.line);
    piece(0, 1, ROPE.wide, ROPE.rope);
    const step = Math.max(ROPE.twist / long, CLOSEST_TWISTS / shown);
    for (let k = 0; k < 1; k += step)
      piece(k, Math.min(1, k + step * ROPE.shade), ROPE.wide, ROPE.dark);
  }
}

/** A bow leans back on the lid's edge by so much, and is so thick for its
 *  width that it is still a bow from the side. */
const BOW = { down: 7, leans: 0.42, thick: 0.32 } as const;
/** The bow of each rope, on the lid's near edge. */
export function drawBows(
  c: CanvasRenderingContext2D,
  seen: SeenBox,
  bow: Picture,
  up = 0,
) {
  const edge = -deep / 2 - over - 2,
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
