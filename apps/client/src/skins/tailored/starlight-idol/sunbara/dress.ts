import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { CUT } from "../../alma-mexicana/sunbara/jacket";
import { loafShoulders } from "../../bag-sleeves";
import { openShoulders } from "../../bodice";
import { softBow } from "../../bow";
import { drape, sewn, type Drape } from "../../drape";
import { frill } from "../../edging";
import { clothFill } from "../../fabric";
import { fading, fold, headShade } from "../../folds";
import type { Kit } from "../../types";
import { HEART, INK, LEAF, SHADE, SUN, WHITE } from "./cloth";

type Side = "front" | "side";
/** Round the loaf of its body, as CUT is, let out toward the hem. */
const ROUND: Record<Side, Drape> = {
  front: drape([
    [112, 71, 129, 4],
    [138, 53.4, 146.6, 5],
    [164, 47.6, 152.4, 6],
  ]),
  side: drape([
    [112, 83, 122, 4],
    [138, 65, 150, 5],
    [164, 62, 155.8, 6],
  ]),
};
/** A small sunflower on its leaf, stitched along the hem. */
const flower =
  path("M1 3Q8 6.4 10.6 1.4Q5.6 -1 1 3Z", LEAF, ' stroke-width="1"') +
  flat(
    Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4,
        x = Math.cos(a) * 3.4,
        y = Math.sin(a) * 3.4;
      return `M${(x - 2).toFixed(1)} ${y.toFixed(1)}a2 2 0 1 0 4 0a2 2 0 1 0 -4 0`;
    }).join(""),
    "#ff9f2e",
  ) +
  dot(0, 0, 2.4, 2.4, "#7a4320");
const heart =
  path(
    "M0 5.4Q-7 .6 -6 -3.2Q-3.8 -6.4 0 -2.8Q3.8 -6.4 6 -3.2Q7 .6 0 5.4Z",
    HEART,
    ' stroke-width="1.8"',
  ) + line("M-3.6 -2.6Q-2.8 -3.6 -1.6 -3.2", "#ffd6e4", 1.3);
/** A wide white collar, edged with a frill. */
const COLLAR: Record<Side, readonly [number, number][]> = {
  front: [
    [66, 116],
    [82, 123],
    [100, 125],
    [118, 123],
    [134, 116],
  ],
  side: [
    [76, 118],
    [90, 124],
    [106, 124.6],
    [124, 119],
  ],
};
const collar = (k: Kit, side: Side) => {
  const run = COLLAR[side],
    [ax] = run[0],
    [bx] = run[run.length - 1];
  return (
    frill(k, "collarf", [...run].reverse(), {
      cloth: WHITE,
      count: side === "front" ? 9 : 7,
      deep: 4.4,
    }) +
    k.form(
      `${smooth(run, false)}L${bx - 8} 104H${ax + 8}Z`,
      clothFill(k, "collar", WHITE, [ax, 108, bx, 124]),
      headShade(k, WHITE, [108, 122]),
      { outline: "" },
    )
  );
};
/** Tied behind at the waist in a wide white bow. */
const ties = (k: Kit) =>
  softBow(k, {
    cloth: WHITE,
    edge: SUN.deep,
    at: [100, 136],
    size: 1.1,
    loops: [1, 1],
  });
export const dress = (k: Kit, dir: RedesignView) => {
  const side: Side = dir === "left" ? "side" : "front",
    cut = CUT[side],
    on = ROUND[side];
  const { outline, ends } =
    side === "front"
      ? openShoulders(cut, INK)
      : { outline: cut.replace(/Z$/, ""), ends: "" };
  return (
    k.form(
      cut,
      clothFill(k, "dress", SUN, [48, 128, 152, 152]),
      (side === "front" ? [-0.78, -0.4, 0.4, 0.78] : [-0.5, 0.1, 0.42, 0.74])
        .map((u, i) =>
          fold(k, `d${i}`, on.down(u, 140, 172), 8, SUN, { depth: 0.6 }),
        )
        .join("") +
        (dir === "down" ? loafShoulders(k, SUN) : "") +
        fading(k, "far", on.down(0.99, 120, 170), 14, SUN.deep, 0.6, true) +
        [-0.84, -0.56, -0.28, 0, 0.28, 0.56, 0.84]
          .map((u) => sewn(flower, on.spot(u, 156), 0.95))
          .join("") +
        line(on.level(163.6), WHITE.deep, 5.4, 0.7) +
        line(on.level(163.6), WHITE.base, 4.2) +
        headShade(k, SUN, SHADE),
      { outline },
    ) +
    ends +
    collar(k, side) +
    (dir === "up" ? ties(k) : "") +
    (dir === "down" ? group(heart, "translate(100 130)") : "")
  );
};
