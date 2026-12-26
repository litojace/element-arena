import {
  dot,
  flat,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { bagSleeves, loafShoulders } from "../../bag-sleeves";
import { openShoulders } from "../../bodice";
import { drape, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, fold, headShade } from "../../folds";
import type { Kit } from "../../types";
import { SHORT_BAGS } from "../../wa-no-kokoro/sunbara/sleeves";
import { CUT } from "../../wa-no-kokoro/sunbara/yukata";
import { lightSeam } from "../kit/light";
import { CELL, CREAM, DAWN, GOLD, INK, SHADE, SUN } from "./cloth";

type Side = "front" | "side";
const ROUND: Record<Side, Drape> = {
  front: drape([
    [112, 71, 129, 4],
    [138, 53.4, 146.6, 5],
    [162, 47.4, 152.6, 6],
  ]),
  side: drape([
    [112, 83, 122, 4],
    [138, 65, 150, 5],
    [162, 61.8, 156, 6],
  ]),
};
/** Two rows of cells round it, each pane its own glass, wired in gold. */
const ROWS = [144, 151.4, 158.8] as const;
const cells = (k: Kit, on: Drape) => {
  const count = 12,
    at = (i: number) => -1 + (2 * i) / count;
  const glass = clothFill(k, "cells", CELL, [54, 142, 146, 160]);
  const uprights = Array.from({ length: count + 1 }, (_, i) =>
    smooth(on.down(at(i), ROWS[0], ROWS[2]), false),
  ).join("");
  const glints = Array.from({ length: count }, (_, i) =>
    [0, 1]
      .map((row) => {
        const a = on.spot(at(i + 0.24), ROWS[row] + 5.4),
          b = on.spot(at(i + 0.62), ROWS[row] + 1.8);
        return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      })
      .join(""),
  ).join("");
  return (
    flat(on.band(ROWS[0], ROWS[2]), glass) +
    line(glints, CELL.light, 1.7, 0.85) +
    line(uprights + on.level(ROWS[1]), GOLD.mid, 1.4) +
    line(on.level(ROWS[0]) + on.level(ROWS[2]), GOLD.deep, 3.4) +
    line(on.level(ROWS[0]) + on.level(ROWS[2]), GOLD.mid, 2)
  );
};
/** A sunrise about the neck: its rays go down between the rings of light. */
const yoke = (on: Drape) => {
  const rays = Array.from({ length: 9 }, (_, i): string => {
    const u = -0.96 + i * 0.24,
      foot = on.spot(u, 140 - Math.abs(i - 4) * 0.6),
      a = on.spot(u - 0.07, 128),
      b = on.spot(u + 0.07, 128);
    return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${foot.x.toFixed(1)} ${foot.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}Z`;
  }).join("");
  return (
    flat(rays, DAWN.base) +
    flat(on.band(100, 130), DAWN.base) +
    flat(on.band(100, 124.6), "#ffbe55") +
    flat(on.band(100, 119.4), "#ffe28a") +
    lightSeam(on.level(130), SUN.heart, SUN.ground, 1.9)
  );
};
export const poncho = (k: Kit, dir: RedesignView) => {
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
      clothFill(k, "poncho", CREAM, [48, 128, 152, 152]),
      yoke(on) +
        cells(k, on) +
        (side === "front" ? [-0.8, 0.8] : [0.42, 0.74])
          .map((u, i) =>
            fold(k, `p${i}`, on.down(u, 138, 172), 8, CREAM, { depth: 0.5 }),
          )
          .join("") +
        (dir === "down" ? loafShoulders(k, DAWN) : "") +
        fading(k, "far", on.down(0.99, 120, 170), 12, CREAM.deep, 0.5, true) +
        headShade(k, DAWN, SHADE),
      { outline },
    ) + ends
  );
};
const openEnd = (mouth: readonly Pt[]) => {
  const d = smooth(mouth, false);
  return (
    line(d, INK, 11.4) +
    line(d, GOLD.mid, 9.4) +
    line(d, CELL.base, 6.2) +
    line(d, CELL.light, 1.2, 0.8)
  );
};
export const sleeves = bagSleeves({
  bags: SHORT_BAGS,
  raised: {
    fabric: CREAM,
    ink: INK,
    ease: [2.6, 4.4, 6],
    cuff: { fabric: CELL, share: 0.16, line: GOLD.mid },
    crush: 0.5,
  },
  raisedWrist: 0.6,
  shade: SHADE,
  openEnd,
});
/** The clasp at its neck. */
export const clasp = (x: number) =>
  dot(x, 121, 5, 5, INK) +
  dot(x, 121, 3.8, 3.8, GOLD.mid) +
  dot(x - 0.8, 120.2, 1.4, 1.4, GOLD.lit);
