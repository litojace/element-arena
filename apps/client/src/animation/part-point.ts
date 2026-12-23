import type { CharacterId } from "@arena/shared";
import type { CreaturePart } from "../creature-design";
import { profileEmissionPoint } from "../creature-profile";

/**
 * Where a landmark is in the art drawn facing left (`side`; facing right is
 * that turned round) and in the art seen from behind (`back`), where a
 * champion's arm or fin is not simply its front one mirrored.
 */
export interface PartViews {
  side?: readonly [x: number, y: number];
  back?: readonly [x: number, y: number];
}
/** Parts drawn mirrored when a fighter faces right or away. */
const TURNS_ROUND: ReadonlySet<CreaturePart> = new Set<CreaturePart>([
  "tail",
  "armL",
  "armR",
  "legL",
  "legR",
  "body",
]);

/**
 * A landmark given in the front art, in the art a fighter facing `dir` is
 * drawn from. In the art's own units, before its proportions (`proportioned`
 * grows the head and draws the body in).
 */
export function seenPoint(
  id: CharacterId,
  dir: "down" | "up" | "left" | "right",
  part: CreaturePart,
  [x, y]: readonly [x: number, y: number],
  views?: PartViews,
): [x: number, y: number] {
  if (dir === "down") return [x, y];
  const own = dir === "up" ? views?.back : views?.side;
  if (own) return [dir === "right" ? 200 - own[0] : own[0], own[1]];
  // The body is turned round to face right or away: its left is our right.
  const turned = TURNS_ROUND.has(part) && dir !== "left";
  return profileEmissionPoint(id, dir, part, turned ? 200 - x : x, y);
}
