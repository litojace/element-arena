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
