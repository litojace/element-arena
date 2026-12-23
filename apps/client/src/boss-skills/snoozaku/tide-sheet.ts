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
  /** How round its corners are (px): several billows share the turn. */
  CORNER = 210,
  /** How long a side's two end billows are, beside about 1 for the others. */
  END = 0.62,
  /** The billows stand on the sheet's edge, so far behind the front (px). */
  DIP = 18,
  /**
   * Another row behind the front (High and Medium): how far (px), over how many
   * it comes in, and how much of it shows. A fold in the cloud, never a second
   * edge, and far enough back that the front's own billows never cut it.
   */
  FOLD = { far: 66, comes: 26, shows: 0.4 },
  /** A picture's foot goes this far under the sheet, so no seam shows (px). */
  TUCK = 1.5;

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

/** The billows of a front, side by side. */
interface Billows {
  /**
   * Where each starts, as a share of its side: long ones by short. A side goes
   * from the middle of one corner to the next, so a crease is in every corner.
   */
  sides: number[][];
  /** Each stands out by this much of its length. */
  rise: number;
}
function startsOf(count: number, seed: number): number[] {
  const long = Array.from({ length: count }, (_, i) =>
      i === 0 || i === count - 1
        ? END
        : 0.45 + 1.1 * hash((seed + i) * 3 + 5) + (i % 3 ? 0 : 0.75),
    ),
    whole = long.reduce((sum, w) => sum + w, 0);
  let at = 0;
  return [0, ...long.map((w) => (at += w / whole))];
}
const billowsOf = (
  wide: number,
  high: number,
  rise: number,
  seed = 0,
): Billows => ({
  sides: [wide, high, wide, high].map((n, i) => startsOf(n, seed + i * 40)),
  rise,
});
const FRONT = billowsOf(15, 8, 0.36),
  /** On Low fewer and longer ones, as high. */
  FRONT_LOW = billowsOf(11, 6, 0.28),
  FOLDS = billowsOf(15, 8, 0.28, 200);

/** The sides of the court clockwise: the corner each starts in, and its way. */
const SIDES = [
  { x: 0, y: 0, dx: 1, dy: 0, long: W },
  { x: W, y: 0, dx: 0, dy: 1, long: H },
  { x: W, y: H, dx: -1, dy: 0, long: W },
  { x: 0, y: H, dx: 0, dy: -1, long: H },
];
/** How long a side of a box `inset` px in is, its corners `r` round. */
const sideLong = (side: number, inset: number, r: number) =>
  SIDES[side].long - 2 * inset - 2 * r + (TAU / 4) * r;
/** The place `f` of the way along it. */
function placeOn(side: number, f: number, inset: number, r: number): Point {
  const { x, y, dx, dy, long } = SIDES[side],
    whole = sideLong(side, inset, r),
    s = f * whole,
    bend = (TAU / 8) * r,
    // Its second half is its first half seen from the other end.
    near = Math.max(0, Math.min(s, whole - s)),
    turn = near < bend ? TAU / 8 - near / r : 0,
    along = near < bend ? r - r * Math.sin(turn) : r + near - bend,
    a = inset + (s === near ? along : long - 2 * inset - along),
    b = inset + r - r * Math.cos(turn);
  // Inward is to the right of the way it goes.
  return { x: x + dx * a - dy * b, y: y + dy * a + dx * b };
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
  { sides, rise }: Billows,
  grown: number,
): Billow[] {
  const box = inset - DIP,
    r = CORNER * grown;
  return sides.flatMap((starts, side) =>
    starts.slice(0, -1).map((f, i) => {
      const from = placeOn(side, f, box, r),
        to = placeOn(side, starts[i + 1], box, r),
        long = Math.hypot(to.x - from.x, to.y - from.y),
        breath = 1 + 0.1 * Math.sin(time * 1.7 + (side * 11 + i) * 2.4);
      return {
        from,
        to,
        // It goes clockwise: inward is to its right.
        nx: (from.y - to.y) / long,
        ny: (to.x - from.x) / long,
        long,
        out: long * rise * breath * grown,
      };
    }),
  );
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
  rowAt(inset - FOLD.far, time, FOLDS, 1);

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
        // It faces away from the corner it turns.
        nx > 0 ? base : W - base,
        ny > 0 ? base : H - base,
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
      const x = (from.x + to.x) / 2 - nx * TUCK,
        y = (from.y + to.y) / 2 - ny * TUCK;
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
  // While they are still flat their lines are too thin to draw whole.
  row(tideFront(inset, stage.sway, stage.low, grown), alpha * clamp(grown * 2));
}
