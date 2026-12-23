import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import type { CreaturePart } from "../creature-design";
import { redesignOf } from "../champion-redesign/registry";

/**
 * A band, strap or wreath goes round the skull behind what grows out of its
 * side: Cindrake's near horn, Pangrove's near ear. In profile those costumes'
 * headwear is therefore drawn with the head, under the horn or ear. What sits
 * on top or floats (a hat, a halo, an umbrella) stays over everything.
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

/** The layer for a costume's `accessory` drawn for `part`, in this view. */
export const underEarLayer = (
  id: CharacterId,
  dir: Facing,
  accessory: string,
  part: CreaturePart,
  svg: string,
): CreaturePart =>
  (dir === "left" || dir === "right") &&
  (part === "flame" || part === "hat") &&
  !svg.includes("data-crest") &&
  redesignOf(id) &&
  ROUND_THE_HEAD[id]?.has(accessory)
    ? "head"
    : part;
