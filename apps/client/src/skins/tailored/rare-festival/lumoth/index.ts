import { line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { bodice } from "../../bodice";
import { drape, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading } from "../../folds";
import type { Kit, TailoredCostume } from "../../types";
import { silkTassel } from "../kit/tassel";
import { BAMBOO, GOLD, INK, PAPER, RED } from "./cloth";

/** As round as a lantern, and open at the foot like one. */
const CUT = {
  front:
    "M84 107Q74 112 69 121Q60 134 61.6 147Q63 157 73 162.4Q86 166.6 100 166.6Q114 166.6 127 162.4Q137 157 138.4 147Q140 134 131 121Q126 112 116 107Z",
  side: "M86 107Q78 112 73 121Q65 134 66 147Q67 157 76 162.4Q88 166.6 101 166.6Q115 166.6 127 162.4Q136 157 137 147Q138 134 128 121Q121 112 113 107Z",
};
const ROUND: Record<"front" | "side", Drape> = {
  front: drape([
    [112, 74, 126, 4],
    [121, 69, 131, 5],
    [134, 62, 138, 6],
    [147, 61.6, 138.4, 6],
    [157, 66.6, 133.4, 5.4],
    [163, 74, 126, 4.6],
  ]),
  side: drape([
    [112, 78, 121, 4],
    [121, 73, 128, 5],
    [134, 66.4, 136, 6],
    [147, 66, 137, 6],
    [157, 70, 132, 5.4],
    [163, 77, 126, 4.6],
  ]),
};
/** A hoop under the paper: its shade below, the paper lit above it. */
const hoops = (on: Drape) =>
  [120, 127.6, 135.2, 142.8, 150.4]
    .map(
      (v) =>
        line(on.level(v + 1.7), PAPER.deep, 3, 0.4) +
        line(on.level(v - 1.4), "#ffffff", 1.4, 0.75) +
        line(on.level(v), BAMBOO, 1.5),
    )
    .join("");
const rim = (on: Drape) =>
  line(on.level(158.6), INK, 9) +
  line(on.level(158.8), RED.base, 7) +
  line(on.level(156.8), RED.light, 1.2, 0.8) +
  line(on.level(155), GOLD, 1.7);
const lantern = (k: Kit, dir: RedesignView) => {
  const side = dir === "left" ? "side" : "front",
    on = ROUND[side],
    fill = clothFill(k, "paper", PAPER, [62, 124, 138, 150]);
  const cloths =
    hoops(on) +
    fading(k, "far", on.down(0.99, 116, 166), 16, PAPER.deep, 0.7, true);
  return side === "side"
    ? k.form(CUT.side, fill, cloths + rim(on), {
        outline: CUT.side.replace(/Z$/, ""),
      })
    : bodice(k, CUT.front, fill, cloths, {
        fabric: PAPER,
        ink: INK,
        shade: [112, 126],
        sewnOn: rim(on),
      });
};
const tassel = (k: Kit, dir: RedesignView) =>
  dir === "up"
    ? ""
    : silkTassel(k, "tassel", {
        from: dir === "left" ? [80, 124] : [100, 126],
        to: dir === "left" ? [78, 138] : [100, 139],
        ink: INK,
        silk: RED,
        long: 13,
      });

/**
 * Lumoth "Paper Lantern": a dress as round as a lantern, bamboo hoops showing
 * through the paper, and the lantern's tassel at its collar.
 */
export const LUMOTH: TailoredCostume = {
  dress: ({ dir }) => ({
    body: { over: (k) => lantern(k, dir) + tassel(k, dir) },
  }),
};
