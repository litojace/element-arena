// The sea of the Dream Tide as it comes in: one sheet of cloud from the
// court's edges to a billowing front, where today's plain band has its edge.
// The sheet is four plain rectangles, as the band is; its front is a picture a
// billow. (Drawn as shapes, a thousand small triangles cost a weak phone more
// than the whole band does.)
import type Phaser from "phaser";
import { clamp, hash, smooth, TAU } from "../kit/motion";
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
   * Another row behind the front (High and Medium): how far (px), over how many
   * it comes in, and how much of it shows. A fold in the cloud, never a second
   * edge, and far enough back that the front's own billows never cut it.
   */
  FOLD = { far: 66, comes: 26, shows: 0.4, turned: 0.37 };

/** How far the sheet has come up: how solid it is, and how full its billows. */
export interface Coming {
  alpha: number;
  grown: number;
}
/** What is left of it as it thins out. */
export const thinned = (alpha: number): Coming => ({ alpha, grown: 1 });
/**
 * The sheet as it comes, by the warning's progress: its billows swell out of
 * the court's edge. Reduce motion fades them in, full as they are.
 */
export function tideComes(k: number, calm: boolean): Coming {
  const u = clamp(k * 8);
  return calm ? thinned(u) : { alpha: 1, grown: smooth(u) };
}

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
  FRONT_LOW = billowsOf(34, 0.28),
  FOLDS = billowsOf(46, 0.28);

/** The place `f` of the way round a rounded box `inset` from the court's edge. */
function round(
  inset: number,
  f: number,
  /** How round its corners are (px). */
  r: number,
): Point & { nx: number; ny: number } {
  const wide = W - 2 * inset - 2 * r,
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
/** A row of billows all the way round, about `inset` px in. */
function rowAt(
  inset: number,
  time: number,
  { starts, rise }: Billows,
  grown: number,
  /** Another row starts elsewhere on the way round. */
  turned = 0,
): Billow[] {
  const way = 2 * (W + H - 4 * inset),
    feet = starts.slice(0, -1).map((f) => {
      const at = round(inset, turned + f, Math.max(1, CORNER * grown));
      return { x: at.x - at.nx * DIP, y: at.y - at.ny * DIP };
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
      out: (starts[i + 1] - starts[i]) * way * rise * breath * grown,
    };
  });
}
/** The billows of the front. */
export const tideFront = (
  inset: number,
  time: number,
  low: boolean,
  grown = 1,
) => rowAt(inset, time, low ? FRONT_LOW : FRONT, grown);
/** The row behind it. */
export const tideFold = (inset: number, time: number) =>
  rowAt(inset - FOLD.far, time, FOLDS, 1, FOLD.turned);

/** The sheet behind its front, flat, on whichever pen the court is drawn with. */
export function drawTideSheet(
  g: Pen,
  inset: number,
  { alpha, grown }: Coming,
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
  for (const { from, to, nx, ny } of tideFront(inset, 0, low, grown))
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

/** Its front, a picture a billow, and the fold behind it. */
export function drawTideFront(
  stage: Stage,
  inset: number,
  { alpha, grown }: Coming,
  depth: number,
) {
  const row = (billows: Billow[], shows: number) => {
    if (shows <= 0.01) return;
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
  // Only once there is sheet enough for its feet.
  const folded = clamp((inset - FOLD.far - DIP) / FOLD.comes);
  if (!stage.low && folded)
    row(tideFold(inset, stage.sway), alpha * FOLD.shows * folded);
  row(tideFront(inset, stage.sway, stage.low, grown), alpha);
}
