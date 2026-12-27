import { group, type Pt } from "../../../champion-redesign/kit";
import type { Kit } from "../types";
import { BLEACHED, BLOSSOM } from "./cloth";
import type { Knot } from "./knots";

/** Where a bow sits on the obi, and how large: behind, and at the back in profile. */
export interface BowSpot {
  up?: Pt;
  left?: Pt;
  size?: number;
}
export const tied =
  (
    knot: Knot,
    { up = [100, 138], left = [129, 138], size = 0.78 }: BowSpot = {},
  ) =>
  (dir: "up" | "left") =>
  (k: Kit) =>
    group(
      knot(k, {
        cloth: BLOSSOM,
        lining: BLEACHED,
        wide: dir === "left" ? 0.56 : 1,
      }),
      `translate(${(dir === "left" ? left : up).join(" ")}) scale(${size})`,
    );
export type Tied = ReturnType<typeof tied>;
