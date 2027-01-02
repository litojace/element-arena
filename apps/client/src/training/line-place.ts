/**
 * The training's line under its bar gives way to a match's orb: the thing it
 * may be speaking of is never under its words.
 */
import { overlap, type Rect } from "../ui/spotlight";

/** Room between the line and an orb (CSS px). */
const ORB_GAP = 4;

/**
 * How far down the line goes to leave the orbs in sight: 0 where none is
 * under it, and nowhere (undefined) where the fighters' names are below.
 */
export function wayDown(
  line: Rect,
  orbs: readonly Rect[],
  fighters: readonly Rect[],
): number | undefined {
  const under = orbs.filter((orb) => overlap(line, orb) > 0);
  if (!under.length) return 0;
  const foot = Math.max(...under.map((orb) => orb.y + orb.h)),
    down = Math.ceil(foot + ORB_GAP - line.y),
    there = { ...line, y: line.y + down };
  const taken = [...orbs, ...fighters].some((r) => overlap(there, r) > 0);
  return taken ? undefined : down;
}
