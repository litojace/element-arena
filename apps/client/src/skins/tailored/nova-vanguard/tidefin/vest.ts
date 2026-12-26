import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { seat } from "../../stars-stripes/props/seat";
import type { Kit } from "../../types";
import { standCollar } from "../kit/collar";
import { cutTo, FRONT } from "../kit/cuts";
import { corpsStar, lightSeam } from "../kit/light";
import { CHANNEL, CORAL, FOAM, INK, NAVY, TIDE } from "./cloth";

const WETSUIT = cutTo({ hem: 158, wide: [32.4, 31.8] });
const place = (on: Drape, u: number, v: number): Pt => {
  const { x, y } = on.spot(Math.max(-1, Math.min(1, u)), v);
  return [x, y];
};
/** Rows of air chambers, each round as a cushion, from `top` down to `foot`. */
const TOP = 110,
  FOOT = 149,
  ROWS = 4;
const row = (i: number) => TOP + ((FOOT - TOP) * i) / ROWS;
const chambers = (
  k: Kit,
  on: Drape,
  name: string,
  from: number,
  to: number,
) => {
  const outer = (u: number, down: boolean): Pt[] => {
    const run = Array.from({ length: ROWS * 2 + 1 }, (_, i): Pt => {
      const v = TOP + ((FOOT - TOP) * i) / (ROWS * 2);
      // Between the seams the air pushes the edge out.
      const [x, y] = place(on, u, v);
      const out = i % 2 ? 1.5 : -0.3;
      return [x + (u < (from + to) / 2 ? -out : out), y];
    });
    return down ? run : run.reverse();
  };
  const left = outer(from, false),
    right = outer(to, true);
  const shape = `${smooth(right, false)}${smooth(on.along(FOOT, from, to).reverse(), false).replace("M", "L")}${smooth(left, false).replace("M", "L")}Z`;
  const seams = [1, 2, 3].map((i) => on.level(row(i), from, to));
  return k.form(
    shape,
    clothFill(k, name, CORAL, [70, 116, 130, 150]),
    seams
      .map(
        (d) =>
          line(d, CORAL.deep, 5.6, 0.32) +
          line(d, CORAL.deep, 1.6, 0.9) +
          group(line(d, CORAL.light, 2.6, 0.8), "translate(0 3.4)"),
      )
      .join("") +
      flat("M40 90H160V115H40Z", CORAL.deep, 0.45) +
      // A band that throws light back.
      line(on.level((row(2) + row(3)) / 2, from, to), FOAM.deep, 5.6) +
      line(on.level((row(2) + row(3)) / 2, from, to), FOAM.base, 4),
  );
};
const clip = (on: Drape, u: number, v: number) =>
  sewn(
    line("M-12 0H12", INK, 6.4) +
      line("M-12 0H12", NAVY.base, 3.8) +
      path("M-5.6 -4.4H5.6V4.4H-5.6Z", FOAM.base, ' stroke-width="1.8"') +
      line("M-2 -2V2M2 -2V2", NAVY.base, 1.6),
    on.spot(u, v),
    0.84,
  );
const vest = (k: Kit, dir: RedesignView, on: Drape) => {
  if (dir === "up")
    return (
      chambers(k, on, "vest", -1, 1) +
      sewn(
        dot(0, 0, 10, 10, INK) + corpsStar(8.4, TIDE, NAVY.base),
        on.spot(0, 122),
      )
    );
  const c = FRONT[dir];
  return (
    chambers(k, on, "vestl", -1, c - 0.09) +
    chambers(k, on, "vestr", c + 0.09, 1) +
    clip(on, c, 129) +
    clip(on, c, 144.6)
  );
};
/** The wetsuit's pale side panels, a lit seam down each. */
const panels = (on: Drape, dir: RedesignView) => {
  const at = dir === "left" ? [0.5] : [-0.66, 0.66];
  return at
    .map((u) =>
      lightSeam(smooth(on.down(u, 148, 166), false), TIDE, CHANNEL, 1.8),
    )
    .join("");
};
export const divingClothes = (k: Kit, dir: RedesignView) => {
  const on = WETSUIT.on[dir === "left" ? "side" : "front"];
  return (
    seat(k, dir, NAVY) +
    garment(k, dir, {
      cut: WETSUIT,
      cloth: NAVY,
      ink: INK,
      folds: [],
      sewnOn: (_, round) => panels(round, dir),
    }) +
    vest(k, dir, on) +
    standCollar(k, dir, {
      cloth: NAVY,
      lining: FOAM.base,
      edge: TIDE,
      gap: 4,
      tall: 9,
    })
  );
};
