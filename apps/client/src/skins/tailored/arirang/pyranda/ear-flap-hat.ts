import { line, path, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit } from "../../types";
import { earCap } from "../props/ear-cap";
import { FLEECE, INK, SUEDE } from "./cloth";

/**
 * The chestnut seller's hat: suede over the crown, its fleece lining turned up
 * in a broad flap at the brow and showing along two flaps that keep the ears'
 * place warm. Its own great ears come up through it.
 */
const EDGE: Record<RedesignView, readonly Pt[]> = {
  down: [
    [44, 112],
    [55, 116],
    [62.6, 109],
    [61, 94],
    [64, 80],
    [80, 71.6],
    [100, 70],
    [120, 71.6],
    [136, 80],
    [139, 94],
    [137.4, 109],
    [145, 116],
    [156, 112],
  ],
  left: [
    [44, 76],
    [62, 73],
    [84, 71],
    [102, 76],
    [110, 88],
    [111, 105],
    [120, 116],
    [131, 111],
    [156, 98],
  ],
  up: [
    [44, 104],
    [70, 111],
    [100, 113],
    [130, 111],
    [156, 104],
  ],
};
const SEAMS: Record<RedesignView, string> = {
  down: "M100 40V60M80 45Q70 54 66 66M120 45Q130 54 134 66",
  left: "M100 44Q104 58 103 74M118 45Q132 62 136 106",
  up: "M100 42V112M78 46Q60 70 60 108M122 46Q140 70 140 108",
};
/** Fleece is curls: small rounds along a line, lit from above. */
const curls = (d: string, wide: number) =>
  line(d, INK, wide + 3.4) +
  line(d, FLEECE.base, wide) +
  `<path d="${d}" fill="none" stroke="${FLEECE.deep}" stroke-width="${wide * 0.74}" stroke-linecap="round" stroke-dasharray="0.1 ${wide * 0.72}" opacity=".5"/>` +
  `<path d="${d}" fill="none" stroke="${FLEECE.light}" stroke-width="${wide * 0.5}" stroke-linecap="round" stroke-dasharray="0.1 ${wide * 0.72}" stroke-dashoffset="-1"/>`;
/** The flap at the brow, turned up against the crown; from the side its end. */
const BROW: Partial<Record<RedesignView, readonly Pt[]>> = {
  down: [
    [71, 70],
    [73, 57],
    [86, 51.4],
    [100, 50],
    [114, 51.4],
    [127, 57],
    [129, 70],
    [114, 66.6],
    [100, 65.8],
    [86, 66.6],
  ],
  left: [
    [59.6, 70],
    [63, 58],
    [73, 51],
    [85, 50],
    [91, 57],
    [88, 67],
    [74, 67.4],
  ],
};
/** Curls in rows that keep to the flap, each lit from above. */
const CURLS: Partial<Record<RedesignView, string>> = {
  down: "M78 58.6Q100 51.6 122 58.6M75.6 65Q100 57.6 124.4 65",
  left: "M68 58.6Q76 54 85 54.6M65 65Q75 60.4 86 61.6",
};
const browFlap = (k: Kit, dir: RedesignView) => {
  const flap = BROW[dir];
  if (!flap) return "";
  const rows = CURLS[dir],
    curled = (color: string, wide: number, up: number) =>
      `<path d="${rows}" transform="translate(${-up} ${-up})" fill="none" stroke="${color}" stroke-width="${wide}" stroke-linecap="round" stroke-dasharray="0.1 5.6"/>`;
  return k.form(
    smooth(flap, true),
    clothFill(k, "flap", FLEECE, [66, 50, 132, 72]),
    curled(FLEECE.deep, 5.2, 0) +
      curled(FLEECE.base, 5, 0.5) +
      curled(FLEECE.light, 3.2, 0.7),
  );
};
/** The cord each flap ties with, left to hang. */
const CORDS: Partial<Record<RedesignView, readonly string[]>> = {
  down: ["M64 106Q59 115 62 125", "M136 106Q141 115 138 125"],
  left: ["M121 114Q124 121 120 128"],
};
const cords = (k: Kit, dir: RedesignView) =>
  (CORDS[dir] ?? [])
    .map((d, i) => {
      const [x, y] = d.split(" ").slice(-2).map(Number);
      return (
        line(d, INK, 4) +
        line(d, SUEDE.light, 1.8) +
        path(
          `M${x - 3.4} ${y - 1}Q${x} ${y - 4} ${x + 3.4} ${y - 1}Q${x + 4} ${y + 4} ${x} ${y + 5}Q${x - 4} ${y + 4} ${x - 3.4} ${y - 1}Z`,
          clothFill(k, `pompon${i}`, FLEECE, [x - 4, y - 3, x + 4, y + 5]),
          ' stroke-width="1.6"',
        )
      );
    })
    .join("");
export const earFlapHat = (dir: RedesignView) => (k: Kit) =>
  cords(k, dir) +
  earCap(k, dir, {
    edge: EDGE[dir],
    fill: clothFill(k, "hat", SUEDE, [58, 48, 140, 104]),
    worn:
      fold(
        k,
        "hat0",
        dir === "left"
          ? [
              [112, 46],
              [122, 62],
              [124, 96],
            ]
          : [
              [126, 47],
              [138, 66],
              [143, 96],
            ],
        7,
        SUEDE,
        { depth: 0.55 },
      ) + line(SEAMS[dir], SUEDE.deep, 1.5, 0.85),
    trim: (edge) => curls(edge, 5.6),
  }) +
  browFlap(k, dir);
