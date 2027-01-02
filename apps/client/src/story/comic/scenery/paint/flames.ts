/**
 * Fire, as its drawings show it: broad tongues in depths, red at their edge,
 * gold within, palest at the root. Each sways in a wave that runs from its
 * root to its tip, rises and sinks in its own time, and now and then a lick
 * comes off the top and goes out. Every rhythm fits the loop a whole number
 * of times, so the last drawing runs into the first. What fire it is, a
 * brazier's or a log's, is its look (fire-loop.ts, log-flame.ts).
 */
import { css, trace, type Ctx, type RGB } from "./brush";

const TAU = Math.PI * 2;
type Pt = [across: number, up: number];
/** How tall a fire stands, in the frame's units, and how much narrower than
 *  tall its looks are drawn. */
interface Size {
  tall: number;
  narrow: number;
}
/** A depth's color, at the root and at the tip. */
export type Skin = readonly [root: RGB, tip: RGB];

export const EDGE: Skin = [
  [255, 138, 58],
  [244, 85, 44],
];
export const FLAME: Skin = [
  [255, 196, 70],
  [255, 148, 56],
];
export const GOLD: Skin = [
  [255, 244, 92],
  [255, 212, 66],
];
export const HEART: Skin = [
  [255, 250, 160],
  [255, 244, 110],
];

/** One tongue, in the fire's own height: 1 is from its root to its tip. */
export interface Tongue {
  at: number;
  /** Half its width. */
  wide: number;
  tall: number;
  lean: number;
  bend: number;
  /** How often it sways, and rises, in one loop, and where in them it starts. */
  sways: number;
  rises: number;
  from: number;
}
export const tongue = (
  ...[at, wide, tall, lean, bend, sways, rises, from]: number[]
): Tongue => ({ at, wide, tall, lean, bend, sways, rises, from });

/** Something small that leaves the fire: from where, which way it drifts,
 *  when in the loop, and how large. */
export interface Loose {
  at: number;
  drift: number;
  when: number;
  size: number;
}
/** What makes one fire unlike another. */
export interface FireLook {
  /** Its depths, far to near. */
  depths: readonly (readonly [Skin, readonly Tongue[]])[];
  /** How far its tongues rise and sink, in shares of their height. */
  leaps: number;
  licks: readonly Loose[];
  sparks: readonly Loose[];
}
/** How long a lick lasts, in loops. */
const LICK_LASTS = 0.55;

/** How tall a tongue stands at `t` (0 to 1) of the loop. */
const heightOf = (
  { tall, rises, from }: Tongue,
  { leaps }: FireLook,
  t: number,
) => tall * (1 + leaps * Math.sin(TAU * (rises * t + from)));

/** A tongue's outline at `t` of the loop. */
function outline(tongue: Tongue, high: number, t: number): Pt[] {
  const { at, wide, lean, bend, sways, from } = tongue;
  const left: Pt[] = [],
    right: Pt[] = [];
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    const middle =
      at +
      lean * u ** 1.4 * high +
      bend * wide * (1.5 * Math.sin(u * Math.PI * 1.7) - 0.9 * u * u) +
      0.085 * u ** 1.3 * Math.sin(TAU * (0.85 * u - sways * t + from));
    // (A waist runs up it with its sway.)
    const half =
      wide *
      Math.sin(Math.PI * Math.min(1, 0.2 + 0.8 * u ** 0.62)) ** 1.1 *
      (1 - 0.25 * u) *
      (1 + 0.3 * u * Math.sin(TAU * (1.1 * u - sways * t + from + 0.3)));
    left.push([middle - half, high * u]);
    right.push([middle + half, high * u]);
  }
  return [...left, ...right.reverse()];
}

/** A small leaf of fire, pointed above, its middle at (x, y). */
function leaf(x: number, y: number, half: number, tall: number, lean: number) {
  const side = (e: -1 | 1) =>
    Array.from({ length: 15 }, (_, i): Pt => {
      const v = i / 14 - 0.5;
      const w = Math.sin(Math.PI * (v + 0.5) ** 0.75);
      return [x + lean * v * tall + e * half * w, y + v * tall];
    });
  return [...side(-1), ...side(1).reverse()];
}

/** Fills a shape of a fire `tall` and `narrow`, its color going from root to
 *  tip between two heights. */
function fill(
  c: Ctx,
  { tall, narrow }: Size,
  points: readonly Pt[],
  [root, tip]: Skin,
  [low, high]: readonly [number, number],
  shows = 1,
) {
  const color = c.createLinearGradient(0, -low * tall, 0, -high * tall);
  color.addColorStop(0, css(root, shows));
  color.addColorStop(1, css(tip, shows));
  c.fillStyle = color;
  trace(
    c,
    points.map(([x, up]) => [x * narrow * tall, -up * tall] as const),
  );
  c.fill();
}

/** How far along its way a loose thing is at `t`; at 1 and past it, gone. */
const along = ({ when }: Loose, t: number, lasts = 1) =>
  ((((t - when) % 1) + 1) % 1) / lasts;

/** A fire at `t` of its loop, its root's middle at the origin. */
export function burning(c: Ctx, size: Size, look: FireLook, t: number) {
  for (const lick of look.licks) {
    const v = along(lick, t, LICK_LASTS);
    if (v >= 1) continue;
    const y = 0.82 + 0.26 * v;
    fill(
      c,
      size,
      leaf(
        lick.at + lick.drift * v,
        y,
        lick.size * 1.1 * (1 - 0.6 * v),
        lick.size * 2.6 * (1 - 0.45 * v),
        lick.drift,
      ),
      EDGE,
      [y - 0.1, y + 0.1],
      Math.sin(Math.PI * Math.min(1, 0.15 + v)) ** 0.7,
    );
  }
  for (const [skin, tongues] of look.depths)
    for (const one of tongues) {
      const high = heightOf(one, look, t);
      fill(c, size, outline(one, high, t), skin, [0.25 * high, high]);
    }
  for (const spark of look.sparks) {
    const v = along(spark, t);
    const x =
      spark.at +
      spark.drift * v +
      0.03 * Math.sin(TAU * (v * 1.5 + spark.when));
    const y = 0.62 + 0.55 * v;
    fill(
      c,
      size,
      leaf(x, y, spark.size * 1.4, spark.size * 3.4, 0),
      [FLAME[0], EDGE[0]],
      [y - 0.02, y + 0.02],
      Math.sin(Math.PI * v) ** 0.6,
    );
  }
}
