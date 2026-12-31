import { flat, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit } from "../../types";
import { VELVET } from "./cloth";
import { corded } from "./trim";

/** One front laid over the other, both edges corded, down to the sash. */
export const wrapped = (on: Drape, dir: RedesignView, waist = 145) => {
  if (dir === "up") return "";
  const c = frontOf(dir),
    far = dir === "left" ? 0.7 : 1;
  const run = (from: number, to: number, end: number): Pt[] =>
    [0, 0.3, 0.65, 1].map((t) => {
      const { x, y } = on.spot(
        c + from + (to - from) * t,
        107 + (end - 107) * t,
      );
      return [x, y];
    });
  return (
    corded(run(-0.4 * far, 0, 128)) + corded(run(0.42, -0.46 * far, waist), 2.4)
  );
};
/** A sash of the same velvet, corded along both edges. */
export const sash = (k: Kit, on: Drape, from = 143, to = 151) =>
  flat(
    on.band(from, to),
    clothFill(k, "sash", VELVET, [70, from - 3, 132, to + 1]),
  ) +
  flat(on.band(to - 0.6, to + 2), VELVET.deep, 0.6) +
  corded(on.along(from), 1.6) +
  corded(on.along(to), 1.6);
