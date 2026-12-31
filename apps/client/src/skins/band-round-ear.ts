import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import type { CreaturePart } from "../creature-design";
import { redesignOf } from "../champion-redesign/registry";

/**
 * A band, strap or wreath goes round the skull behind what grows out of its
 * side: Cindrake's near horn, Pangrove's ears. Those costumes' headwear is
 * therefore drawn with the head, under the horn or ear: in profile, and from
 * the front too where the ears are drawn over the head. What sits on top or
 * floats (a hat, a halo, an umbrella) stays over everything, and so does what
 * is tucked by the ear (`overEar`).
 * Redesigned champions only; today's keep theirs.
 */
const ROUND_THE_HEAD: Partial<Record<CharacterId, ReadonlySet<string>>> = {
  cindrake: new Set([
    "modern-pirates",
    "modern-campus",
    "modern-stars",
    "modern-idol",
    "modern-sun",
    "modern-wa",
    "modern-hua",
    "modern-mex",
    "modern-racing",
    "goggles",
  ]),
  pangrove: new Set([
    "modern-pirates",
    "modern-hero",
    "modern-racing",
    "modern-sun",
    "modern-vanguard",
    "flower-crown",
  ]),
};

/** Whose ears are over the head from the front as well. */
const EARS_IN_FRONT: ReadonlySet<CharacterId> = new Set(["pangrove"]);
const OVER_EAR = "data-over-ear";
/** A piece of such a costume that stays over the ear (a flower by it). */
export const overEar = (svg: string) => `<g ${OVER_EAR}="1">${svg}</g>`;

/** The layer for a costume's `accessory` drawn for `part`, in this view. */
export const underEarLayer = (
  id: CharacterId,
  dir: Facing,
  accessory: string,
  part: CreaturePart,
  svg: string,
  nearEarOut: boolean,
): CreaturePart => {
  const overIt = svg.includes(OVER_EAR);
  // The near ear itself is over the hat there, with this on it.
  if (overIt && part === "flame" && nearEarOut) return "ears";
  return (dir === "left" ||
    dir === "right" ||
    (dir === "down" && EARS_IN_FRONT.has(id))) &&
    (part === "flame" || part === "hat") &&
    !svg.includes("data-crest") &&
    !overIt &&
    redesignOf(id) &&
    ROUND_THE_HEAD[id]?.has(accessory)
    ? "head"
    : part;
};
