import { group, line, type Pt } from "../../../champion-redesign/kit";
import { flapOverTail } from "../over-tail/flap";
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

/** Behind, the obi's two long ends fall from the bow over the root of a tail. */
export const obiFall = (bow: Tied, ink: string, foot = 164) =>
  flapOverTail({
    top: 141,
    foot,
    wide: [11, 17.4],
    out: [90, 149],
    cloth: BLOSSOM,
    worn: (_, on) => {
      const parted = "M100 141Q101 154 100 172";
      return (
        line(parted, BLOSSOM.deep, 4.6, 0.6) +
        line(parted, ink, 2) +
        line(on.level(foot - 2.6), BLEACHED, 1.9) +
        line(on.level(foot - 5.4), BLOSSOM.deep, 0.9, 0.6)
      );
    },
    hungBy: (k) => bow("up")(k),
  });
