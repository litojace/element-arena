import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import { redesignOf } from "../champion-redesign/registry";
import { fashionCut } from "./fashion-fits";
import { neckRing } from "./neck-ring";

/**
 * How Abyssal Expedition's diving suit (epic-fashion.ts) sits on a redesigned
 * body in profile: its cloth goes round the body from the chest to the back,
 * its breastplate lies on the chest, its tank on the back, and its pressure
 * collar goes round the neck. Version 1's was a plate on the near shoulder.
 */

/** The suit's cloth, which a diver's bare arms come out of. */
export const SUIT_CLOTH = "#294553";

export interface SuitInProfile {
  /** The outline of its cloth, about `x`. */
  cut: string;
  /** Where the cut's middle is in the picture. */
  x: number;
  /** The middle of the breastplate and of the tank, from `x`. */
  plate: number;
  tank: number;
  collar: ReturnType<typeof neckRing>;
}

/** How far the breastplate's middle is behind the chest's edge, and the tank's before the back's. */
const PLATE_IN = 5,
  TANK_IN = 8;

/** Null from the front and behind, and for version 1's bodies. */
export function suitInProfile(
  id: CharacterId,
  dir: Facing,
): SuitInProfile | null {
  if (!redesignOf(id) || dir === "up" || dir === "down") return null;
  const side = dir === "left" ? -1 : 1,
    cut = fashionCut(id, dir, "abyssal-expedition");
  const ahead = [...cut.matchAll(/(-?[\d.]+) -?[\d.]+/g)].map(
    ([, x]) => Number(x) * side,
  );
  return {
    cut,
    x: 100 + side * 7,
    plate: side * (Math.max(...ahead) - PLATE_IN),
    tank: side * (Math.min(...ahead) + TANK_IN),
    collar: neckRing(id, dir),
  };
}
