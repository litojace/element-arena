/*
 * What a shot passes behind besides the court's blocks: what other skills
 * stand on the floor (a wall of fire, a cage's crystals, a lamp post). A shot
 * flies at chest height, so one that stands nearer hides it as it hides a
 * fighter who stands there, if it is taller than the shot flies, and only its
 * light shows through, so that it can still be dodged. Who cast first doesn't
 * matter. A shot passes over the fighters on purpose, against that order: it
 * must be seen when it reaches someone.
 */
import type { Vec } from "@arena/shared";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";

/** What stands on the floor: the middle of its foot, how far it reaches to
 * each side and how high it is (px of drawn height). */
export interface Standing extends Vec {
  half: number;
  high: number;
}
/** How high over the floor a shot flies: at a fighter's middle. */
export const SHOT_HIGH = WORLD_ART.fighterFeet;

/** How far a shot's picture reaches back along its way, at most: as long as
 * the longest, Static Lance. */
const SHOT_LONG = 105;
/** A shot: where its head is, and the way it flies. */
export interface Flying extends Vec {
  vx: number;
  vy: number;
}
/** What hides a shot. */
export interface ShotHidden {
  /** The ground line of the furthest thing that hides it: drawn just behind
   * that one, it is behind every nearer one too. */
  line: number;
  /** How much of its head is behind them, 0 to 1. */
  share: number;
}
/** What hides a shot, `r` in radius, if anything does: its head, or the rest
 * of it once that is past. */
export function shotHiddenBy(
  standing: readonly Standing[],
  at: Flying,
  r: number,
): ShotHidden | undefined {
  const ground = at.y + SHOT_HIGH,
    back = (at.vx / (Math.hypot(at.vx, at.vy) || 1)) * SHOT_LONG,
    left = Math.min(at.x, at.x - back) - r,
    right = Math.max(at.x, at.x - back) + r;
  let line = Infinity,
    behind = 0;
  for (const s of standing) {
    if (
      s.y <= ground ||
      s.high <= SHOT_HIGH ||
      s.x + s.half <= left ||
      s.x - s.half >= right ||
      // Its picture doesn't reach up as far as the shot.
      s.y - s.high >= at.y + r
    )
      continue;
    line = Math.min(line, s.y);
    behind += Math.max(
      0,
      Math.min(s.x + s.half, at.x + r) - Math.max(s.x - s.half, at.x - r),
    );
  }
  return line === Infinity
    ? undefined
    : { line, share: Math.min(1, behind / (2 * r)) };
}
