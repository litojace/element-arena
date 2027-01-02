/*
 * What a block hides of an effect, and what passes over it. The court is seen
 * from above at a slant, and everything on it sorts by one line: where it
 * meets the ground. That is enough for what stands or lies there. What is off
 * the ground also has a height, and above a block's top it is in front of the
 * block wherever it is over the ground. The engine (fx-engine.ts) asks here
 * for the line such a thing sorts by.
 */
import type { Rect, Vec } from "@arena/shared";

/** A block on show: its footprint, which its picture fills, and how high it
 * stands (px of drawn height). */
export interface Cover extends Rect {
  high: number;
}
/** What is off the ground: `up` px above its spot on it, `x` across the
 * court. */
export interface Aloft {
  x: number;
  up: number;
  /** How far it reaches to each side of that point. */
  r?: number;
  /** Its spot, when it is laid at another line than where it is (behind
   * everyone it would cover). */
  ground?: number;
}

/** A block's front edge: what sorts by it is the first thing over the block. */
export const frontOf = ({ y, h }: Rect) => y + h;
const within = ({ x, y, w, h }: Rect, at: Vec) =>
  at.x >= x && at.x <= x + w && at.y >= y && at.y <= y + h;

/** The block at a spot of the ground: what happens there happens on top of it,
 * since nothing gets inside. */
export const coverAt = (covers: readonly Cover[], at: Vec) =>
  covers.find((c) => within(c, at));

/**
 * The ground line something off the ground sorts by: its own, or the front
 * edge of the nearest block that it hangs over or in front of.
 */
export function sortLine(
  covers: readonly Cover[],
  y: number,
  { x, up, r = 0, ground = y }: Aloft,
) {
  let line = y;
  for (const c of covers)
    if (
      // Higher than the block, or over ground in front of it after all.
      (up >= c.high || ground >= frontOf(c)) &&
      line < frontOf(c) &&
      x + r >= c.x &&
      x - r <= c.x + c.w &&
      // Else it is further up the screen than all of the block's picture.
      ground - up + r >= c.y
    )
      line = frontOf(c);
  return line;
}

/** Where something comes to rest: there, and the ground line it is over. */
export interface Rest extends Vec {
  ground: number;
  /** How high above the floor: a block's height on top of one, else 0. */
  up: number;
}
/** The least of a block's picture its top takes up, of its depth: of one as
 * high as it is deep the picture still shows some. */
const LEAST_TOP = 0.35;
/** How far a thing lying down reaches up the screen, of how far across. */
const LIES_FLAT = 0.6;
/**
 * Where something that comes down at `at`, reaching `r` to each side, comes to
 * rest: on the floor, or on the top of the block that stands there. A block's
 * picture shows its top above its front, so the spots of its footprint close
 * up into that top, and into a round within it: a bowl has no corners.
 */
export function restOn(covers: readonly Cover[], at: Vec, r = 0): Rest {
  const c = coverAt(covers, at);
  if (!c) return { x: at.x, y: at.y, ground: at.y, up: 0 };
  const wide = c.w / 2,
    deep = Math.max(c.h - c.high, c.h * LEAST_TOP) / 2,
    across = (at.x - c.x) / wide - 1,
    down = (at.y - c.y) / (c.h / 2) - 1;
  return {
    x:
      c.x +
      wide +
      across * Math.sqrt(1 - down ** 2 / 2) * Math.max(0, wide - r),
    y:
      c.y +
      deep +
      down * Math.sqrt(1 - across ** 2 / 2) * Math.max(0, deep - r * LIES_FLAT),
    ground: at.y,
    up: c.high,
  };
}
/**
 * Something on its way over the ground from where it rests at `from` to where
 * it will at `to`, `k` 0 to 1: it is at the height it is going to without a
 * jump, and over a block it is over that block's top.
 */
export function restBetween(
  covers: readonly Cover[],
  from: Vec,
  to: Vec,
  k: number,
  r = 0,
): Rest {
  const [a, b] = [restOn(covers, from, r), restOn(covers, to, r)],
    mix = (p: number, q: number) => p + (q - p) * k,
    over = coverAt(covers, { x: mix(from.x, to.x), y: mix(from.y, to.y) });
  return {
    x: mix(a.x, b.x),
    y: mix(a.y, b.y),
    ground: mix(a.ground, b.ground),
    up: over?.high ?? mix(a.up, b.up),
  };
}

/** How near a block a move has to be for the block to hide any of it. */
const NEAR = { behind: 90, beside: 60 };
/**
 * Whether a move that happens at `at`, on the floor, is right behind a block:
 * then the block hides what of it stays low, as it hides who is there.
 */
export const behindCover = (covers: readonly Cover[], at: Vec) =>
  covers.some(
    (c) =>
      at.y < c.y &&
      at.y > c.y - NEAR.behind &&
      at.x > c.x - NEAR.beside &&
      at.x < c.x + c.w + NEAR.beside,
  );

/**
 * The block that something in the air, over `at`, has flown at from `from` and
 * struck: nothing gets inside one. Not from behind it: see meetsCover.
 */
export function struckCover(covers: readonly Cover[], from: Vec, at: Vec) {
  const c = coverAt(covers, at);
  return c && from.y >= c.y ? c : undefined;
}
/** Steps of a reach looked at: less than the narrowest block is wide. */
const LOOKS = 12;
/**
 * Where what reaches over the floor from `from` to `to` (an arm, a beam) first
 * meets a block, just inside it. Not from behind the block: that side of it is
 * turned away, and the block hides what strikes there.
 */
export function meetsCover(covers: readonly Cover[], from: Vec, to: Vec) {
  const n = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / LOOKS);
  for (let i = 1; i <= n; i++) {
    const at = {
        x: from.x + ((to.x - from.x) * i) / n,
        y: from.y + ((to.y - from.y) * i) / n,
      },
      c = coverAt(covers, at);
    if (c) return from.y < c.y ? undefined : at;
  }
  return undefined;
}
