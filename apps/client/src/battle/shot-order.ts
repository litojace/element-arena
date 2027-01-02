/*
 * What a shot passes behind besides the court's blocks: what other skills
 * stand on the floor (a wall of fire, a cage's crystals, a lamp post). A shot
 * flies at chest height, so one that stands nearer hides it as it hides a
 * fighter who stands there, if it is taller than the shot flies. Who cast
 * first doesn't matter, and who is in its way is not hidden from anybody: a
 * shot still passes over the fighters.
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

/**
 * The ground line of the furthest thing that hides a shot at `at`, `r` in
 * radius, or undefined: drawn just behind that one, it is behind every nearer
 * one too.
 */
export function shotHiddenBy(
  standing: readonly Standing[],
  at: Vec,
  r: number,
): number | undefined {
  const ground = at.y + SHOT_HIGH;
  let line: number | undefined;
  for (const s of standing)
    if (
      s.y > ground &&
      s.high > SHOT_HIGH &&
      Math.abs(s.x - at.x) <= s.half + r &&
      // Its picture reaches up as far as the shot.
      s.y - s.high < at.y + r &&
      (line === undefined || s.y < line)
    )
      line = s.y;
  return line;
}
