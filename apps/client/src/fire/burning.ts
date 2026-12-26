// Fire for every skill, drawn from the painted sheet (fire-sheet.ts): flames
// on their own, many that burn as one, a ring and a column. Tools only.
import { smoothstep } from "../animation/fade-curves";
import type { Fx } from "../fx-engine";
import { hash, TAU } from "../fx-kits";
import type { FireTones } from "../ultimate-fx/flames";
import { firePicture } from "./fire-sheet";

/** Frames of a flame's loop, and how many a second (ms given everywhere). */
const BEATS = 10,
  RATE = 15;
/** The painted pieces, as they stand in the court's px. */
const TUFT = { wide: 88, tall: 78 },
  TONGUE = { wide: 42, tall: 88 },
  COLUMN = { half: 40, lap: 200 };
/** A flame is never flatter than this (width by height): one that sinks also
 * narrows, as a dying fire does, and is not squashed on the floor. */
const FLATTEST = 1.25;
/** One picture over the one before it at the same depth. */
const LATER = 1e-12;
/** Clearly under or over a layer, and still inside of its step. */
const HAIR = 4e-9;

export interface Flame {
  x: number;
  y: number;
  /** Its size in the court's px. */
  wide: number;
  tall: number;
  /** Where in the loop it began (any number). */
  seed: number;
  /** ms; 0 for a still one. */
  time: number;
  tones: FireTones;
  alpha?: number;
  /** Which way it burns: 0 up, clockwise (radians). */
  turn?: number;
  depth: number;
}
const beat = (time: number, seed: number) =>
  Math.floor((time / 1000) * RATE + hash(seed) * BEATS) % BEATS;

function put(
  fx: Fx,
  name: string,
  f: Omit<Flame, "wide" | "tall" | "seed" | "time">,
  scaleX: number,
  scaleY: number,
) {
  const { texture, cell, across, down } = firePicture(fx.scene, f.tones, name),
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

/** A flame on its own, its outline round all of it. */
export function flameAlone(fx: Fx, f: Flame) {
  if ((f.alpha ?? 1) <= 0.01 || f.tall < 2 || f.wide < 1) return;
  put(
    fx,
    `tongue-${beat(f.time, f.seed)}`,
    f,
    (way(f.seed) * f.wide) / TONGUE.wide,
    f.tall / TONGUE.tall,
  );
}
/**
 * Flames that burn as one body, the furthest first: their dark edge goes
 * behind them all, so only the whole has an outline.
 */
export function flamesTogether(fx: Fx, flames: readonly Flame[], under = 0) {
  const each = (f: Flame, ink: "" | "-ink", depth: number) => {
    if ((f.alpha ?? 1) <= 0.01 || f.tall < 2) return;
    put(
      fx,
      `tuft-${hash(f.seed * 2.3) < 0.5 ? "a" : "b"}${ink}-${beat(f.time, f.seed)}`,
      { ...f, depth },
      (way(f.seed) * Math.min(f.wide, f.tall * FLATTEST)) / TUFT.wide,
      f.tall / TUFT.tall,
    );
  };
  // Where drawing is dear, its own deep red is edge enough.
  if (fx.lavish) for (const f of flames) each(f, "-ink", f.depth - under - HAIR);
  for (const f of flames) each(f, "", f.depth);
}

export interface Ring {
  x: number;
  y: number;
  r: number;
  /** The floor's own squash: 1 where the court is seen from straight above. */
  squash: number;
  /** How tall it burns (px), and how much of that now (0 to 1). */
  tall: number;
  high?: number;
  /** How far apart its flames stand; they are about twice as wide. */
  apart: number;
  seed: number;
  time: number;
  tones: FireTones;
  alpha?: number;
}
/**
 * How a flame of a wall stands at `a` round a ring, by its share of width and
 * height: on the ring's sides the wall runs away from the eye, so its flames
 * are slim there and each covers the foot of the one behind.
 */
export const onWall = (a: number) => {
  const side = Math.abs(Math.cos(a)) ** 1.5;
  return { wide: 1 - 0.42 * side, tall: 1 + 0.3 * side };
};
/** A ring of fire: one low wall, its crest never level. */
export function fireRing(fx: Fx, o: Ring) {
  const { high = 1, alpha = 1 } = o,
    apart = o.apart * (fx.lavish ? 1 : 1.5),
    n = Math.max(6, Math.round((TAU * o.r) / apart)),
    flames: Flame[] = [];
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5 * hash(o.seed + i * 3.1)) / n) * TAU,
      y = o.y + Math.sin(a) * o.r * o.squash,
      // Its crest runs round it in slow swells, over each one's own height.
      swell =
        0.8 +
        0.3 * Math.sin(a * 3 + o.time / 310 + o.seed) +
        0.2 * Math.sin(a * 7 - o.time / 190),
      own = 0.7 + 0.65 * hash(o.seed + i * 5.7),
      wall = onWall(a);
    flames.push({
      x: o.x + Math.cos(a) * o.r,
      y: y + 3,
      wide: apart * (1.9 + 0.6 * hash(i * 2.9 + o.seed)) * wall.wide,
      tall: o.tall * high * swell * own * wall.tall,
      seed: o.seed + i * 1.37,
      time: o.time,
      tones: o.tones,
      alpha,
      turn: Math.cos(a) * 0.1,
      depth: fx.standDepth(y + 3),
    });
  }
  flames.sort((p, q) => p.y - q.y);
  flamesTogether(fx, flames, fx.standDepth(32) - fx.standDepth(0));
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
}
/** A column of fire from its foot up to `top`. */
export function fireColumn(fx: Fx, c: Column) {
  const scale = c.half / COLUMN.half,
    lap = COLUMN.lap * scale,
    frame = beat(c.time, 0),
    at = (name: string, y: number) =>
      put(fx, `${name}-${frame}`, { ...c, y }, scale, scale);
  if (c.foot - c.top < 4) return;
  // From the top down, so what stands on the floor covers the seam.
  for (let n = Math.ceil((c.foot - c.top) / lap) - 1; n > 0; n--)
    at("column", c.foot - n * lap);
  at("footing", c.foot);
}

/** Fire lying on the floor, half as wide as `r` tells. */
export function fireBed(
  fx: Fx,
  o: Pick<Flame, "x" | "y" | "seed" | "time" | "tones" | "alpha"> & {
    r: number;
  },
) {
  const size = o.r / 106;
  put(
    fx,
    `bed-${Math.floor(beat(o.time, o.seed) / 2)}`,
    { ...o, depth: 0.281 },
    size * way(o.seed),
    size,
  );
}
/** How a flame flares up and goes. */
export const flaring = (k: number, up: number, goes: number) =>
  smoothstep(0, up, k) * (1 - smoothstep(goes, 1, k));
