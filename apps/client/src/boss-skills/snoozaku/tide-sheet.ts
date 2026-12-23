// The sea of the Dream Tide as it comes in: one sheet of cloud from the
// court's edges to a billowing front, where today's plain band has its edge.
// The sheet is four plain rectangles, as the band is; its front is a picture a
// billow. (Drawn as shapes, a thousand small triangles cost a weak phone more
// than the whole band does.)
import type Phaser from "phaser";
import { hash, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { billowPicture, HIGH } from "./billow-form";
import { DREAM } from "./palette";

type Pen = Phaser.GameObjects.Graphics;
type Point = { x: number; y: number };
const W = 1600,
  H = 900,
  /** How round its corners are (px). */
  CORNER = 130,
  /** The billows stand on the sheet's edge, so far behind the front (px). */
  DIP = 18,
  /**
   * The rows of billows behind the front (High and Medium): each so far behind
   * it (px), and how much of it shows: folds, never a second edge.
   */
  FOLDS = [
    { far: 104, shows: 0.3 },
    { far: 52, shows: 0.45 },
  ];

/** The billows of a front, one after another. */
interface Billows {
  /** Where each starts, as a share of the way round: long ones by short. */
  starts: number[];
  /** Each stands out by this much of its length. */
  rise: number;
}
function billowsOf(count: number, rise: number): Billows {
  const long = Array.from(
      { length: count },
      (_, i) => 0.45 + 1.1 * hash(i * 3 + 5) + (i % 3 ? 0 : 0.75),
    ),
    whole = long.reduce((sum, w) => sum + w, 0);
  let at = 0;
  return { starts: [0, ...long.map((w) => (at += w / whole))], rise };
}
const FRONT = billowsOf(46, 0.36),
  /** On Low fewer and longer ones, as high. */
  FRONT_LOW = billowsOf(34, 0.28);

/** The place `f` of the way round a rounded box `inset` from the court's edge. */
function round(inset: number, f: number): Point & { nx: number; ny: number } {
  const r = CORNER,
    wide = W - 2 * inset - 2 * r,
    high = H - 2 * inset - 2 * r,
    bend = (TAU / 4) * r;
  let s = (f - Math.floor(f)) * 2 * (wide + high + 2 * bend);
  // Side by side, each with the corner after it; its inner side faces (nx, ny).
  const sides = [
    { x: inset + r, y: inset, dx: 1, dy: 0, long: wide },
    { x: W - inset, y: inset + r, dx: 0, dy: 1, long: high },
    { x: W - inset - r, y: H - inset, dx: -1, dy: 0, long: wide },
    { x: inset, y: H - inset - r, dx: 0, dy: -1, long: high },
  ];
  for (const { x, y, dx, dy, long } of sides) {
    const nx = -dy,
      ny = dx;
    if (s <= long) return { x: x + dx * s, y: y + dy * s, nx, ny };
    s -= long;
    if (s <= bend) {
      const a = s / r,
        // The corner's own middle, and the way from there back out to it.
        mx = x + dx * long + nx * r,
        my = y + dy * long + ny * r,
        ox = -nx * Math.cos(a) + dx * Math.sin(a),
        oy = -ny * Math.cos(a) + dy * Math.sin(a);
      return { x: mx + ox * r, y: my + oy * r, nx: -ox, ny: -oy };
    }
    s -= bend;
  }
  return { x: inset + r, y: inset, nx: 0, ny: 1 };
}
/** One billow: the foot it stands on, the way it faces, how far it stands out. */
export interface Billow {
  from: Point;
  to: Point;
  nx: number;
  ny: number;
  long: number;
  out: number;
}
/** The billows of the front, all the way round, about `inset` px in. */
export function tideFront(
  inset: number,
  time: number,
  low: boolean,
  /** Another row starts elsewhere on the way round. */
  turned = 0,
): Billow[] {
  const { starts, rise } = low ? FRONT_LOW : FRONT,
    way = 2 * (W + H - 4 * inset),
    feet = starts.slice(0, -1).map((f) => {
      const { x, y, nx, ny } = round(inset, turned + f);
      return { x: x - nx * DIP, y: y - ny * DIP };
    });
  return feet.map((from, i) => {
    const to = feet[(i + 1) % feet.length],
      long = Math.hypot(to.x - from.x, to.y - from.y),
      breath = 1 + 0.1 * Math.sin(time * 1.7 + i * 2.4);
    return {
      from,
      to,
      // It goes clockwise: inward is to its right.
      nx: (from.y - to.y) / long,
      ny: (to.x - from.x) / long,
      long,
      out: (starts[i + 1] - starts[i]) * way * rise * breath,
    };
  });
}

/** The sheet behind its front, flat, on whichever pen the court is drawn with. */
export function drawTideSheet(
  g: Pen,
  inset: number,
  alpha: number,
  low: boolean,
) {
  if (alpha <= 0.01) return;
  const base = tideHides(inset);
  g.fillStyle(DREAM.cloud[2], alpha)
    .fillRect(0, 0, W, base)
    .fillRect(0, H - base, W, base)
    .fillRect(0, base, base, H - 2 * base)
    .fillRect(W - base, base, base, H - 2 * base);
  // Round a corner of the court, up to the feet of the billows that turn it.
  for (const { from, to, nx, ny } of tideFront(inset, 0, low))
    if (Math.min(Math.abs(nx), Math.abs(ny)) > 1e-6)
      g.fillTriangle(
        from.x,
        from.y,
        to.x,
        to.y,
        from.x < W / 2 ? base : W - base,
        from.y < H / 2 ? base : H - base,
      );
}
/** The plain rectangles' edge: from there out the sheet hides the court. */
export const tideHides = (inset: number) => inset - DIP;

/** Its front, a picture a billow, and the folds behind it. */
export function drawTideFront(
  stage: Stage,
  inset: number,
  alpha: number,
  depth: number,
) {
  if (alpha <= 0.01) return;
  const row = (billows: Billow[], shows: number) => {
    for (const { from, to, nx, ny, long, out } of billows) {
      const x = (from.x + to.x) / 2,
        y = (from.y + to.y) / 2;
      if (!stage.sees(x, y, long, long)) continue;
      const { name, length, turn } = billowPicture(long, nx, ny);
      stage.put(name, x, y, 0, {
        scale: long / length,
        tall: out / (HIGH * long),
        turn,
        alpha: shows,
        clear: true,
        depth,
      });
    }
  };
  if (!stage.low)
    FOLDS.forEach(({ far, shows }, i) => {
      if (inset > far)
        row(
          tideFront(inset - far, stage.sway, false, 0.37 * (i + 1)),
          alpha * shows,
        );
    });
  row(tideFront(inset, stage.sway, stage.low), alpha);
}
