import { flat, line, type Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import type { Drape } from "../drape";
import { clothFill, type Fabric } from "../fabric";
import { flapOverTail } from "../over-tail/flap";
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

/** Behind, the faja's broad end hangs from its last turn, woven and fringed. */
export const fajaFall = (
  cloth: Fabric,
  ink: string,
  stripe: string,
  band: (k: Kit) => string,
) =>
  flapOverTail({
    top: 150,
    foot: 163.4,
    wide: [16.6, 18],
    cloth,
    worn: (_, on) =>
      [162.8].map((v) => line(on.level(v), stripe, 1.1, 0.95)).join("") +
      Array.from({ length: 7 }, (_, i) => {
        const { x, y } = on.spot(-0.8 + (i * 1.6) / 6, 159.6);
        return flat(
          `M${(x - 1.9).toFixed(1)} ${y.toFixed(1)}l1.9 -2.2l1.9 2.2l-1.9 2.2Z`,
          stripe,
        );
      }).join(""),
    belt: { art: band, at: [147.6, 157] },
    hungBy: (_, on) => {
      const threads = on
        .along(163.4, -0.94, 0.94, 11)
        .map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}v4.2`)
        .join("");
      return line(threads, ink, 4.4) + line(threads, cloth.light, 1.9);
    },
  });
