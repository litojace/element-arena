import { line, smooth, type Pt } from "../../../champion-redesign/kit";
import type { Drape } from "../drape";
import { sewn } from "../drape";
import type { Fabric } from "../fabric";
import { seam } from "../folds";
import type { TailorView } from "../types";
import { knotted } from "./middle-jacket";

/**
 * The closing of a side-fastened gown or jacket (dajin): from the throat over
 * to the wearer's right armpit and down that side, bound along its edge and
 * held by knotted buttons. A costume that wears one says `ownRight`.
 */
const RUN: Record<
  "down" | "left" | "right",
  readonly (readonly [u: number, v: number])[]
> = {
  down: [
    [0, 113],
    [-0.16, 121],
    [-0.5, 126.4],
    [-0.8, 131],
  ],
  // From the wearer's left it goes round out of sight.
  left: [
    [-0.42, 113],
    [-0.56, 121],
    [-0.98, 126],
  ],
  right: [
    [-0.42, 113],
    [-0.3, 121],
    [-0.02, 126.4],
    [0.2, 131],
  ],
};
export const sideClosing = (
  on: Drape,
  facing: TailorView["facing"],
  {
    cloth,
    binding,
    cord,
    foot,
  }: { cloth: Fabric; binding: string; cord: string; foot: number },
) => {
  if (facing === "up") return seam(on.down(0, 110, foot), cloth, 1.1);
  const spots = RUN[facing].map(([u, v]) => on.spot(u, v)),
    run = spots.map(({ x, y }): Pt => [x, y]),
    [last] = RUN[facing].slice(-1),
    down = facing === "left" ? [] : on.down(last[0], last[1], foot).slice(1),
    d = smooth([...run, ...down], false);
  return (
    line(d, cloth.deep, 5, 0.6) +
    line(d, binding, 2.8) +
    spots
      .slice(1)
      .map((spot) => sewn(knotted(cord, cloth), spot, 0.86))
      .join("")
  );
};
