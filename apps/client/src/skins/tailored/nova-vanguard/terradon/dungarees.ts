import {
  dot,
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { seam } from "../../folds";
import { seat } from "../../stars-stripes/props/seat";
import type { Kit } from "../../types";
import { standCollar } from "../kit/collar";
import { FRONT } from "../kit/cuts";
import { corpsStar, lightSeam } from "../kit/light";
import { CHANNEL, INK, LEAF, LINEN, OLIVE, SPROUT, STEEL } from "./cloth";

const BIB = 0.52,
  TOP = 122,
  WAIST = 143;
const p = ({ x, y }: { x: number; y: number }): Pt => [x, y];
/** The bib and what it is part of: up over the belly, down at the sides. */
const drill = (on: Drape, c: number) => {
  const at = (u: number, v: number) => p(on.spot(Math.max(-1, u), v));
  return `${smooth([-1, c - BIB - 0.12].map((u) => at(u, WAIST)).concat([at(c - BIB, WAIST - 8), at(c - BIB + 0.04, TOP)]), false)}${smooth([at(c - BIB + 0.04, TOP), at(c, TOP), at(c + BIB - 0.04, TOP)], false).replace("M", "L")}${smooth([at(c + BIB - 0.04, TOP), at(c + BIB, WAIST - 8), at(c + BIB + 0.12, WAIST), at(1, WAIST)], false).replace("M", "L")}`;
};
const strap = (on: Drape, u: number, to: number) => {
  const d = smooth(
    [
      p(on.spot(to, 108)),
      p(on.spot((u + to) / 2, 115)),
      p(on.spot(u, TOP + 3)),
    ],
    false,
  );
  return (
    line(d, INK, 8.4) + line(d, OLIVE.base, 5.6) + line(d, OLIVE.light, 1, 0.8)
  );
};
/** A seed packet standing in a pocket, its picture out at the top. */
const packet = (color: string, flower: string) =>
  path("M-4.4 -9H4.4V2H-4.4Z", color, ' stroke-width="1.6"') +
  [0, 72, 144, 216, 288]
    .map((a) => {
      const r = (a * Math.PI) / 180;
      return dot(Math.sin(r) * 1.9, -5 - Math.cos(r) * 1.9, 1.3, 1.3, flower);
    })
    .join("") +
  dot(0, -5, 1, 1, "#ffe27a");
const pocket = (inside: string) =>
  inside +
  path(
    "M-7.6 -3Q0 -1 7.6 -3V5Q0 9 -7.6 5Z",
    OLIVE.base,
    ' stroke-width="1.8"',
  ) +
  line("M-6 -.4Q0 1.2 6 -.4", OLIVE.light, 1.2);
export const dungarees = (k: Kit, dir: RedesignView) => {
  const c = FRONT[dir],
    on = SHIRT.on[sideOf(dir)],
    top = drill(on, c);
  return (
    seat(k, dir, OLIVE) +
    garment(k, dir, {
      cut: SHIRT,
      cloth: LINEN,
      ink: INK,
      sewnOn: () =>
        flat(
          `${top}L160 180H40Z`,
          clothFill(k, "drill", OLIVE, [74, 124, 128, 156]),
        ) +
        line(top, INK, 2.1) +
        line(on.level(WAIST + 1), OLIVE.deep, 1.6) +
        lightSeam(on.level(154.6), SPROUT, CHANNEL, 1.7) +
        (dir === "up"
          ? strap(on, -0.3, -0.62) + strap(on, 0.3, 0.62)
          : seam(on.down(c, WAIST + 2, 162), OLIVE, 1.4) +
            [-1, 1]
              .map((way) => {
                const u = c + way * (BIB - 0.13);
                return Math.abs(u) > 0.95
                  ? ""
                  : strap(on, u, u + way * 0.14) +
                      sewn(
                        dot(0, 0, 3.4, 3.4, INK) +
                          dot(0, 0, 2.3, 2.3, STEEL.mid) +
                          dot(-0.6, -0.7, 0.8, 0.8, STEEL.lit),
                        on.spot(u, TOP + 5),
                      );
              })
              .join("") +
            sewn(
              pocket(packet("#ffe2ee", "#ff7fb0")),
              on.spot(c + 0.02, 136),
              1.05,
            )),
    }) +
    standCollar(k, dir, {
      cloth: LINEN,
      lining: LINEN.deep,
      edge: LEAF.mid,
      tall: 9,
      gap: 6,
    }) +
    (dir === "down"
      ? sewn(corpsStar(4.6, SPROUT, CHANNEL), on.spot(0.62, 150))
      : "")
  );
};
