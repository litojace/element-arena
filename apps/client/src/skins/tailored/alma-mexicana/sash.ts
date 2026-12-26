import { flat, line, type Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import type { Drape } from "../drape";
import { clothFill, type Fabric } from "../fabric";
import { flying } from "../ribbon";
import type { Kit } from "../types";

/**
 * A faja: a woven sash wound at the waist, knotted at one hip, its ends
 * hanging. `hip`: where the knot is in profile.
 */
export const faja = (
  k: Kit,
  on: Drape,
  dir: RedesignView,
  cloth: Fabric,
  { v = 148, wide = 8, stripe = "#ffffff", hip = -0.2 } = {},
) => {
  const u = dir === "left" ? hip : 0.3,
    { x, y } = on.spot(u, v + wide / 2);
  const end = (name: string, dx: number, long: number) =>
    flying(
      k,
      name,
      [
        [x, y],
        [x + dx * 0.6, y + long / 2],
        [x + dx, y + long],
      ] as Pt[],
      [4, 6.4],
      cloth,
    );
  return (
    line(on.level(v + wide + 0.4), cloth.deep, 2.6, 0.4) +
    flat(on.band(v, v + wide), clothFill(k, "faja", cloth, [68, v, 134, v])) +
    line(on.level(v + wide * 0.32), stripe, 1.1, 0.9) +
    line(on.level(v + wide * 0.68), stripe, 1.1, 0.9) +
    line(on.level(v) + on.level(v + wide), cloth.deep, 1.5) +
    (dir === "up"
      ? ""
      : end("enda", -4, 14) +
        end("endb", 4.4, 12) +
        k.form(
          `M${x - 4.6} ${y - wide * 0.8}Q${x} ${y - wide} ${x + 4.6} ${y - wide * 0.8}Q${x + 6} ${y} ${x + 3.4} ${y + 2}Q${x} ${y + 3} ${x - 3.4} ${y + 2}Q${x - 6} ${y} ${x - 4.6} ${y - wide * 0.8}Z`,
          clothFill(k, "fajaknot", cloth, [x - 5, y - 6, x + 5, y + 2]),
          "",
        ))
  );
};
