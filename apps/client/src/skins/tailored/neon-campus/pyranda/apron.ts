import {
  dot,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit } from "../../types";
import { flapOverTail } from "../../over-tail/flap";
import { inked } from "../props/inked";
import { CREAM, INK, ORANGE } from "./cloth";

const WAIST = 143,
  HEM = 160;
/** Its foot in scallops between two places round the body. */
const scalloped = (on: Drape, from: number, to: number) => {
  const count = Math.max(3, Math.round((to - from) / 0.24)),
    step = (to - from) / count;
  return Array.from({ length: count }, (_, i) => {
    const a = on.spot(to - i * step, HEM - 3),
      b = on.spot(to - (i + 1) * step, HEM - 3);
    return `Q${((a.x + b.x) / 2).toFixed(1)} ${((a.y + b.y) / 2 + 7.4).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  }).join("");
};
const LOOPS = `M100 ${WAIST + 5}Q88 ${WAIST - 6} 82 ${WAIST + 1}Q82 ${WAIST + 11} 100 ${WAIST + 5}Q118 ${WAIST + 11} 118 ${WAIST + 1}Q112 ${WAIST - 6} 100 ${WAIST + 5}Z`;
/** Behind, the bow's two broad ends, scalloped like its foot. */
export const APRON_ENDS = flapOverTail({
  top: 147,
  foot: 164,
  wide: [9, 19],
  cloth: CREAM,
  worn: (_, on, edge) =>
    line(edge, ORANGE.light, 7) + line(edge, CREAM.base, 4.6),
  hungBy: () =>
    inked(path(LOOPS, CREAM.base), INK) +
    dot(100, WAIST + 5, 4.4, 4.8, INK) +
    dot(100, WAIST + 5, 2.8, 3.2, CREAM.base),
});
/** A bib apron, tied in a bow behind. */
export const apron = (k: Kit, on: Drape, dir: RedesignView) => {
  if (dir === "up")
    return (
      line(on.level(WAIST), INK, 6) + line(on.level(WAIST), CREAM.base, 3.8)
    );
  const c = frontOf(dir),
    [from, to] = dir === "left" ? [-1, 0.24] : [-0.72, 0.72];
  const run = (u: number, a: number, b: number): Pt[] => on.down(u, a, b);
  const bib = dir === "left" ? [c - 0.34, c + 0.44] : [-0.44, 0.44];
  const right = run(to, WAIST, HEM - 3);
  return (
    line(on.level(WAIST), INK, 6) +
    line(on.level(WAIST), CREAM.base, 3.8) +
    inked(
      path(
        `${smooth([...run(bib[0], 104, WAIST), ...run(bib[1], 104, WAIST).reverse()], false)}Z`,
        clothFill(k, "bib", CREAM, [78, 112, 124, 140]),
      ) +
        path(
          `${smooth(on.along(WAIST, from, to), false)}${smooth(right, false).replace("M", "L")}${scalloped(on, from, to)}Z`,
          clothFill(k, "apron", CREAM, [74, WAIST, 130, HEM]),
        ),
      INK,
    ) +
    line(on.level(WAIST + 1, from, to), CREAM.deep, 1.3, 0.8) +
    line(on.level(HEM - 6, from, to), ORANGE.base, 1.6)
  );
};
