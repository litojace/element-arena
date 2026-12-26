// Fire for every skill, drawn from the painted sheets (fire-sheet.ts): a flame
// on its own, many that burn as one, a column and coals. Tools only; a ring of
// fire is ring.ts.
import type { Fx } from "../fx-engine";
import { hash } from "../fx-kits";
import { firePicture } from "./fire-sheet";
import {
  BEATS,
  BED,
  BED_BEATS,
  BREATH,
  COLUMN,
  SHAPES,
  TAIL,
  type FireShape,
} from "./shapes";
import type { FireTones } from "./tones";

/** A flame is never flatter than this (width by height): one that sinks also
 * narrows, as a dying fire does, and is not squashed on the floor. */
const FLATTEST = 1.25;
/** One picture over the one before it at the same depth. */
const LATER = 1e-12;
/** Clearly under or over a layer, and still inside of its step. */
export const HAIR = 4e-9;

export interface Flame {
  x: number;
  y: number;
  /** Its size in the court's px. */
  wide: number;
  tall: number;
  /** Which one it is (any number): where in the loop it began and which way
   * round it is. Never from where it is or how large: it would skip about. */
  seed: number;
  /** ms; 0 for a still one. */
  time: number;
  tones: FireTones;
  alpha?: number;
  /** Which way it burns: 0 up, clockwise (radians). */
  turn?: number;
  depth: number;
  /** The low fire between flames, as wide as it is told. */
  low?: boolean;
}
/** Which of its pictures it shows. Its time may run from before 0. */
function beat({ time, seed, tones }: Pick<Flame, "time" | "seed" | "tones">) {
  const n = Math.floor(
    (time / 1000) * SHAPES[tones.burns].rate + hash(seed) * BEATS,
  );
  return ((n % BEATS) + BEATS) % BEATS;
}

function put(
  fx: Fx,
  name: string,
  f: Pick<Flame, "x" | "y" | "tones" | "alpha" | "turn" | "depth">,
  scaleX: number,
  scaleY: number,
) {
  const { texture, cell, across, down } = firePicture(f.tones, name),
    [, , w, h, ax, ay, density] = cell;
  fx.picture({
    texture,
    frame: name,
    x: f.x,
    y: f.y,
    originX: ax / w,
    originY: ay / h,
    scaleX: scaleX / density / across,
    scaleY: scaleY / density / down,
    rotation: f.turn,
    alpha: f.alpha,
    depth: f.depth + LATER * fx.picturesPlaced,
  });
}
/** Both ways round, so no two side by side are the same. */
const way = (seed: number) => (hash(seed * 1.7 + 3) < 0.5 ? -1 : 1);
const seen = (f: Flame) => (f.alpha ?? 1) > 0.01 && f.tall >= 2 && f.wide >= 1;
/** Puts one of the shapes up as wide and tall as the flame is. */
const putShape = (
  fx: Fx,
  name: string,
  [half, tall]: FireShape,
  f: Flame,
  wide: number,
) =>
  put(
    fx,
    `${name}-${beat(f)}`,
    f,
    (way(f.seed) * wide) / (2 * half),
    f.tall / tall,
  );

/** A flame on its own, its outline round all of it. */
export function flameAlone(fx: Fx, f: Flame) {
  if (seen(f)) putShape(fx, "lick", SHAPES[f.tones.burns].lick, f, f.wide);
}
/** Fire that streams from a round head at (x, y): what flies trails it. */
export function flameTrail(fx: Fx, f: Flame) {
  if (seen(f)) putShape(fx, "tail", [TAIL.head, TAIL.long, 3, 0], f, f.wide);
}
/**
 * Flames that burn as one body, the furthest first: their dark edge goes
 * behind them all, so only the whole has an outline.
 */
export function flamesTogether(fx: Fx, flames: readonly Flame[], under = 0) {
  const burn = flames.filter(seen),
    clump = (f: Flame, ink: "" | "-ink") => {
      const { clumps } = SHAPES[f.tones.burns],
        n = hash(f.seed * 2.3) < 0.5 ? 0 : 1;
      putShape(
        fx,
        `clump-${"ab"[n]}${ink}`,
        clumps[n],
        ink ? { ...f, depth: f.depth - under - HAIR } : f,
        Math.min(f.wide, f.tall * FLATTEST),
      );
    };
  // Where drawing is dear, its own deep red is edge enough.
  if (fx.lavish)
    for (const f of burn)
      if (!f.low && SHAPES[f.tones.burns].edged) clump(f, "-ink");
  for (const f of burn)
    if (f.low) putShape(fx, "run", SHAPES[f.tones.burns].run, f, f.wide);
    else clump(f, "");
}

export interface Column {
  x: number;
  foot: number;
  top: number;
  /** Half its width. */
  half: number;
  time: number;
  tones: FireTones;
  alpha?: number;
  depth: number;
  /** It is off the floor: its end is torn into tongues, not a foot. */
  loose?: boolean;
}
/** A column of molten fire from its foot up to `top`. */
export function fireColumn(fx: Fx, c: Column) {
  const scale = c.half / COLUMN.half,
    lap = COLUMN.lap * scale,
    frame = beat({ ...c, seed: 0 }),
    at = (name: string, y: number) =>
      put(fx, `${name}-${frame}`, { ...c, y }, scale, scale);
  if (c.foot - c.top < 4) return;
  // From the top down, so what stands on the floor covers the seam.
  for (let n = Math.ceil((c.foot - c.top) / lap) - 1; n > 0; n--)
    at("column", c.foot - n * lap);
  at(c.loose ? "torn" : "footing", c.foot);
}

/**
 * Molten fire breathed out over the floor from (x, y) along `way`: as far as
 * `reach`, and `spread` to each side (radians).
 */
export function fireBreath(
  fx: Fx,
  o: Pick<Flame, "x" | "y" | "seed" | "time" | "tones" | "alpha" | "depth"> & {
    way: number;
    reach: number;
    spread: number;
  },
) {
  const size = o.reach / BREATH.reach;
  if (size < 0.05) return;
  put(
    fx,
    `breath-${beat(o)}`,
    { ...o, turn: o.way + Math.PI / 2 },
    size * (Math.sin(o.spread) / Math.sin(BREATH.spread)),
    size,
  );
}

/** Over the marks on the floor, under all that stands (fx.floorSolid + a hair). */
const ON_FLOOR = 0.281;
/** Burning coals lying on the floor, as far as `r` round (x, y). */
export function fireBed(
  fx: Fx,
  o: Pick<Flame, "x" | "y" | "seed" | "time" | "tones" | "alpha"> & {
    r: number;
  },
) {
  const size = o.r / BED;
  put(
    fx,
    `bed-${Math.floor((beat(o) * BED_BEATS) / BEATS)}`,
    { ...o, depth: ON_FLOOR },
    size * way(o.seed),
    size,
  );
}
