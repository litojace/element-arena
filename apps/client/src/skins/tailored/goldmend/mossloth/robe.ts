import { flat, group, line } from "../../../../champion-redesign/kit";
import type { Piece, TailorView } from "../../types";
import { goldLine } from "../../vestment/porcelain";
import { pleatedRobe, silkPanel } from "../../vestment/robe";
import { LINEN, PAD, WARE, WATER } from "./ware";

/** Rings on still water, where something small has just gone in. */
const ripples =
  [
    [19, 8],
    [12, 5],
    [5.6, 2.2],
  ]
    .map(
      ([rx, ry]) =>
        `<ellipse rx="${rx}" ry="${ry}" fill="none" stroke="${WARE.light}" stroke-width="1.7"/>`,
    )
    .join("") + flat("M0 -17Q4 -11 0 -8Q-4 -11 0 -17Z", "#ffffff");
/** Reeds round the hem, worked in green. */
const REEDS = {
  round:
    "M70 164V152M74 166V156M78 167V150M122 167V150M126 166V156M130 164V152",
  left: "M104 169V152M109 169V157M114 168V150M119 168V156M124 167V151M129 166V155",
};
export const robe =
  ({ dir }: TailorView): Piece =>
  (k) =>
    pleatedRobe(k, dir, LINEN, WATER.base) +
    line(REEDS[dir === "left" ? "left" : "round"], PAD.deep, 2.4) +
    line(REEDS[dir === "left" ? "left" : "round"], PAD.base, 1.2) +
    silkPanel(k, dir, WATER, group(ripples, "translate(0 2)")) +
    (dir === "left"
      ? goldLine("M97 141Q112 145 128 140", 2.4)
      : goldLine("M71 141L83 143M117 143L129 141", 2.4));
