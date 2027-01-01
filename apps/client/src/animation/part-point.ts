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
  /** From the front, where it is on the drawing of an arm that is raised. */
  raised?: readonly [x: number, y: number];
  /** The same in profile, facing left, on the near arm's raised drawing. */
  sideRaised?: readonly [x: number, y: number];
  /** The same from behind. */
  backRaised?: readonly [x: number, y: number];
  /**
   * By costume, where it is in one that changes what is there: a piece it
   * takes from the paw leaves the paw.
   */
  skins?: Readonly<Record<string, SkinPlace>>;
}
interface SkinPlace extends Omit<PartViews, "skins"> {
  front: readonly [x: number, y: number];
}
/** How the part is drawn now: an arm in its raised drawing, in a costume. */
export interface PartLook {
  raised?: boolean;
  /** The costume's id, or undefined in its own look. */
  skin?: string;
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
  front: readonly [x: number, y: number],
  ownViews?: PartViews,
  { raised, skin }: PartLook = {},
): [x: number, y: number] {
  const worn = skin ? ownViews?.skins?.[skin] : undefined,
    views: PartViews | undefined = worn ?? ownViews,
    [x, y] = worn?.front ?? front;
  if (dir === "down") return [...((raised && views?.raised) || [x, y])];
  const side = (raised && views?.sideRaised) || views?.side,
    back = (raised && views?.backRaised) || views?.back,
    own = dir === "up" ? back : side;
  if (own) return [dir === "right" ? 200 - own[0] : own[0], own[1]];
  // The body is turned round to face right or away: its left is our right.
  const turned = TURNS_ROUND.has(part) && dir !== "left";
  return profileEmissionPoint(id, dir, part, turned ? 200 - x : x, y);
}
