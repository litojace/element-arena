import { line, type Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import type { Drape } from "../drape";
import { clothFill, type Fabric } from "../fabric";
import { fading, fold } from "../folds";
import type { Kit } from "../types";

/**
 * A long silk sash wound twice round the waist and knotted over the wearer's
 * left hip, its two ends hanging straight, fringed.
 */
export interface Sash {
  cloth: Fabric;
  /** Its upper and lower edge at the sides. */
  from: number;
  to: number;
  /** The fringe. */
  tip: string;
  /** How much of its ends' length hangs behind, over a tail close under it. */
  behind?: number;
}
/** The knot: how far round, and which way its ends spread. */
const KNOT: Record<RedesignView, number> = { down: 0.42, left: -0.2, up: -0.5 };
const end = (
  k: Kit,
  name: string,
  [x, y]: Pt,
  [slant, long]: readonly [number, number],
  { cloth, tip }: Sash,
) => {
  const foot: Pt = [x + slant, y + long],
    n = (v: number) => v.toFixed(1);
  return (
    line(
      [-3.4, -1.2, 1.2, 3.4]
        .map((dx) => `M${n(foot[0] + dx)} ${n(foot[1] - 1)}v4.4`)
        .join(""),
      tip,
      1.7,
    ) +
    k.form(
      `M${n(x - 2.6)} ${n(y)}L${n(x + 2.6)} ${n(y)}L${n(foot[0] + 4.6)} ${n(foot[1])}H${n(foot[0] - 4.6)}Z`,
      clothFill(k, name, cloth, [x - 4, y, x + 6, y + 6]),
      fold(
        k,
        `${name}f`,
        [[x, y], [(x + foot[0]) / 2, y + long / 2], foot],
        3,
        cloth,
        {
          depth: 0.5,
          crease: 0.9,
        },
      ),
    )
  );
};
export const sash = (k: Kit, on: Drape, dir: RedesignView, made: Sash) => {
  const { cloth, from, to } = made,
    mid = (from + to) / 2,
    { x, y } = on.spot(KNOT[dir], mid),
    share = dir === "up" ? (made.behind ?? 1) : 1;
  return (
    k.form(
      on.band(from, to),
      clothFill(k, "sash", cloth, [68, 142, 132, 148]),
      line(on.level(mid + 0.6), cloth.deep, 1.3, 0.8) +
        line(on.level(from + 1.4) + on.level(mid + 2), cloth.light, 1, 0.6) +
        fading(
          k,
          "sashfar",
          on.down(1, from - 2, to + 4),
          12,
          cloth.deep,
          0.55,
          true,
        ),
      { outline: on.level(from) + on.level(to) },
    ) +
    end(k, "endA", [x - 1.4, y], [-3.4 * share, 18 * share], made) +
    end(k, "endB", [x + 1.4, y], [4 * share, 14.6 * share], made) +
    k.form(
      `M${x - 5} ${y - 4.4}Q${x} ${y - 6.4} ${x + 5} ${y - 4.4}Q${x + 6.4} ${y} ${x + 5} ${y + 4.4}Q${x} ${y + 6.4} ${x - 5} ${y + 4.4}Q${x - 6.4} ${y} ${x - 5} ${y - 4.4}Z`,
      clothFill(k, "sashknot", cloth, [x - 6, y - 5, x + 6, y + 5]),
      line(
        `M${x - 1.6} ${y - 5}Q${x + 0.8} ${y} ${x - 1.6} ${y + 5}`,
        cloth.deep,
        1.1,
        0.8,
      ),
    )
  );
};
