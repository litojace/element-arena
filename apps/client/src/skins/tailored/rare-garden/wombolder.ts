import { line, smooth } from "../../../champion-redesign/kit";
import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import { garment } from "../alma-mexicana/garment";
import type { Drape } from "../drape";
import { fabric } from "../fabric";
import { cutTo } from "../nova-vanguard/kit/cuts";
import { endingAt, pairOfSleeves } from "../pair-of-sleeves";
import type { Kit, TailoredCostume } from "../types";
import { roundCollar } from "./kit/round-collar";
import { toadstool, type Toadstool } from "./kit/toadstool";

const INK = "#2e1e12";
const CREAM = fabric("cotton", "#fcf2da", {
    light: "#ffffff",
    deep: "#c0a072",
  }),
  GILL = fabric("cotton", "#dcbf92", { light: "#fff1d4", deep: "#8a6238" }),
  HONEY = fabric("cotton", "#d08a34", { light: "#ffd98a", deep: "#7a4416" });
const SMOCK = cutTo({ hem: 158, wide: [37, 36] });
const { front, side } = ARM_POSES.wombolder;
const sleeves = pairOfSleeves(
  {
    fabric: CREAM,
    ink: INK,
    ease: [3, 4.6, 4.6],
    cuff: { fabric: GILL, share: 0.22, line: GILL.light },
  },
  { front: endingAt(front, 0.5), near: endingAt(side, 0.5) },
);
/** Pleats as fine as a mushroom's gills, spreading from the yoke to the hem. */
const gills = (on: Drape) => {
  const at = Array.from({ length: 13 }, (_, i) => -0.92 + (i * 1.84) / 12);
  return (
    line(
      at.map((u) => smooth(on.down(u, 129, 166), false)).join(""),
      GILL.deep,
      1.7,
      0.6,
    ) +
    line(
      at.map((u) => smooth(on.down(u + 0.04, 131, 164), false)).join(""),
      CREAM.light,
      1.2,
      0.9,
    ) +
    line(on.level(128), GILL.deep, 4.4, 0.6) +
    line(on.level(127.4), GILL.base, 3)
  );
};
const smock = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: SMOCK,
    cloth: CREAM,
    ink: INK,
    woven: (_, on) => gills(on),
    sewnOn: (_, on) =>
      line(on.level(155.6), GILL.deep, 5, 0.6) +
      line(on.level(155.8), GILL.base, 3.2),
  }) + roundCollar(k, dir, GILL);

/** Its warts, no two sides of it alike. */
const WARTS: Record<RedesignView, Toadstool["warts"]> = {
  down: [
    [-0.6, 21, 5.4],
    [-0.16, 11, 6.4],
    [0.3, 24, 5.8],
    [0.66, 9, 4.8],
    [-0.76, 7, 3.6],
    [-0.14, 29, 3.6],
  ],
  left: [
    [-0.48, 22, 5],
    [-0.62, 8, 4.6],
    [0, 13, 6.4],
    [0.4, 23, 5.2],
    [0.64, 8, 4.8],
    [-0.04, 30, 3.4],
  ],
  up: [
    [-0.66, 9, 4.8],
    [-0.3, 24, 5.8],
    [0.16, 11, 6.4],
    [0.6, 21, 5.4],
    [0.76, 7, 3.6],
    [0.14, 29, 3.6],
  ],
};
const hat = (k: Kit, dir: RedesignView) =>
  toadstool(k, dir, {
    head: "wombolder",
    cap: HONEY,
    brow: 65,
    nape: 70,
    top: 29,
    rim: 6,
    warts: WARTS[dir],
  });

/**
 * Wombolder "Mushroom Hollow": a cream smock pleated like gills under the honey
 * cap of the toadstool it dozed beneath.
 */
export const WOMBOLDER: TailoredCostume = {
  dress: (view) => ({
    ...sleeves(view),
    body: { over: (k) => smock(k, view.dir) },
    flame: { keep: "", over: (k) => hat(k, view.dir) },
  }),
};
