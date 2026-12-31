import {
  dot,
  flat,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit } from "../../types";
import { goldLeaf } from "../chima";
import { earCap } from "../props/ear-cap";
import { plumBlossom } from "../props/plum";
import { FUR, GOLD, INK, NAVY, RED } from "./cloth";

/**
 * A child's winter cap: quilted silk round the brow and over the ears' place,
 * edged in white fur, blossoms worked on it, a coral tassel on the brow and
 * two long gilded ribbons down the back. Its own ears stand up behind it.
 */
/** Its lower edge: round the face, or round the nape. */
const EDGE: Record<RedesignView, readonly Pt[]> = {
  down: [
    [44, 104],
    [54, 109],
    [63, 104],
    [63, 90],
    [70, 76],
    [84, 69],
    [100, 72.6],
    [116, 69],
    [130, 76],
    [137, 90],
    [137, 104],
    [146, 109],
    [156, 104],
  ],
  left: [
    [44, 73],
    [62, 72],
    [84, 69],
    [100, 75],
    [108, 88],
    [110, 103],
    [119, 111],
    [130, 107],
    [156, 95],
  ],
  up: [
    [44, 100],
    [70, 108],
    [100, 111],
    [130, 108],
    [156, 100],
  ],
};
const BLOSSOM = { petal: "#ff8fae", lit: "#ffe0e8", heart: "#ffe08a" },
  LEAF = "#7fd08a";
type Sprig = readonly [x: number, y: number, r: number, turn: number];
const SPRIGS: Record<RedesignView, readonly Sprig[]> = {
  down: [
    [76, 60, 4.6, 0],
    [124, 60, 4.6, 30],
    [54.6, 92, 3.8, 10],
    [145.4, 92, 3.8, 40],
  ],
  left: [
    [92, 59, 4.6, 0],
    [122, 76, 5.6, 24],
    [122, 98, 3.8, 50],
    [142, 84, 3.8, 10],
  ],
  up: [
    [68, 74, 5.2, 0],
    [132, 74, 5.2, 30],
    [80, 97, 4, 16],
    [120, 97, 4, 44],
  ],
};
const sprigs = (dir: RedesignView) =>
  SPRIGS[dir]
    .map(([x, y, r, turn]) => {
      const leaf = (way: 1 | -1) =>
        `M${x} ${y}Q${x + way * r * 1.3} ${y - r * 1.1} ${x + way * r * 2.1} ${y + r * 0.3}Q${x + way * r * 1.2} ${y + r * 0.7} ${x} ${y}Z`;
      return (
        flat(leaf(1) + leaf(-1), LEAF) + plumBlossom([x, y], r, BLOSSOM, turn)
      );
    })
    .join("");
/** The seams of the quilting, from the crown down. */
const SEAMS: Record<RedesignView, string> = {
  down: "M100 42V72M82 45Q74 56 70 76M118 45Q126 56 130 76",
  left: "M98 44Q101 58 100 74M116 45Q132 62 134 104",
  up: "M100 42V112M78 46Q58 70 58 106M122 46Q142 70 142 106",
};
/** White fur: a soft band, its tufts catching the light. */
const fur = (d: string) =>
  line(d, INK, 8.6) +
  line(d, FUR.base, 6) +
  `<path d="${d}" fill="none" stroke="${FUR.deep}" stroke-width="4.4" stroke-dasharray="0.9 3.1" opacity=".6"/>` +
  `<path d="${d}" fill="none" stroke="${FUR.lit}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="1.6 2.8"/>`;
const tassel = (k: Kit, [x, y]: Pt) =>
  dot(x, y, 3.4, 3.4, INK) +
  dot(x, y, 2.3, 2.3, "#ff7a62") +
  dot(x - 0.7, y - 0.7, 0.8, 0.8, "#ffe0d4") +
  path(
    `M${x - 1.6} ${y + 2.6}Q${x - 3} ${y + 6} ${x - 2.8} ${y + 10}Q${x} ${y + 11} ${x + 2.8} ${y + 10}Q${x + 3} ${y + 6} ${x + 1.6} ${y + 2.6}Z`,
    clothFill(k, "browtassel", RED, [x - 3, y + 3, x + 3, y + 9]),
    ' stroke-width="1.3"',
  );
/** The two ribbons down the back, gold leaf along them. */
const ribbon = (k: Kit, name: string, [x, y]: Pt, lean: number, long: number) =>
  k.form(
    `M${x - 5} ${y}L${x + lean - 6} ${y + long}L${x + lean} ${y + long + 4}L${x + lean + 6} ${y + long}L${x + 5} ${y}Z`,
    clothFill(k, name, RED, [x - 5, y, x + 6, y + 6]),
    flat(
      [0.3, 0.56, 0.82]
        .map((t) => goldLeaf({ x: x + lean * t, y: y + long * t }, 2.9))
        .join(""),
      GOLD.lit,
    ) + line(`M${x} ${y}L${x + lean} ${y + long}`, RED.deep, 0.8, 0.4),
  );
export const winterCap = (dir: RedesignView) => (k: Kit) =>
  earCap(k, dir, {
    edge: EDGE[dir],
    fill: clothFill(k, "cap", NAVY, [58, 48, 140, 104]),
    worn:
      fold(
        k,
        "cap0",
        dir === "left"
          ? [
              [108, 46],
              [116, 60],
              [116, 90],
            ]
          : [
              [128, 48],
              [139, 66],
              [142, 92],
            ],
        7,
        NAVY,
        { depth: 0.5 },
      ) +
      line(SEAMS[dir], NAVY.deep, 1.5, 0.8) +
      sprigs(dir),
    trim: fur,
  }) +
  (dir === "down" ? tassel(k, [100, 71]) : "") +
  (dir === "left" ? tassel(k, [62, 71]) : "");
/** From the nape: from behind over the dress, in profile behind her. */
export const ribbons = (dir: RedesignView) => (k: Kit) =>
  dir === "up"
    ? ribbon(k, "rA", [96, 108], -5, 40) + ribbon(k, "rB", [104, 108], 5, 40)
    : dir === "left"
      ? ribbon(k, "rA", [134, 104], 9, 38)
      : "";
