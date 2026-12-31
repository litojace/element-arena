import { group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { helmet, type Helmet } from "../props/helmet";
import { CHROME, INK } from "../props/paint";
import { CREAM, GREEN, STEEL } from "./cloth";

/** One pressed tin scale, hung from (0, 0). */
export const scale = (wide: number, long: number, paint = GREEN) =>
  path(
    `M${-wide} 0Q${-wide} ${long * 0.7} 0 ${long}Q${wide} ${long * 0.7} ${wide} 0Q0 ${-long * 0.16} ${-wide} 0Z`,
    paint.base,
    ' stroke-width="1.9"',
  ) +
  line(
    `M${-wide * 0.6} ${long * 0.2}Q${-wide * 0.6} ${long * 0.56} ${-wide * 0.1} ${long * 0.76}`,
    paint.edge,
    1.5,
    0.85,
  );
const CAP: Helmet = {
  head: "pangrove",
  paint: CREAM,
  brow: 65,
  nape: 82,
  top: 44,
  worked: (_, { round }, dir) =>
    // The lowest row first: each lies over the one below it.
    [
      { v: 54, at: [-0.84, -0.42, 0, 0.42, 0.84] },
      { v: 45, at: [-0.7, -0.24, 0.24, 0.7] },
    ]
      .map(({ v, at }, row) =>
        at
          .map((u) => {
            const { x, y } = round.spot(u, v);
            return group(
              scale(12, 15, row ? STEEL : CREAM),
              `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(1 - Math.abs(u) * (dir === "left" ? 0.3 : 0.42)).toFixed(2)} 1)`,
            );
          })
          .join(""),
      )
      .join(""),
};
/** A ridge of rivets over the crown, where the plates are pinned. */
const RIDGE: Record<RedesignView, string> = {
  down: "M100 43V57",
  left: "M74 53Q85 43.6 102 42.4Q121 43 131 57",
  up: "M100 43V72",
};
export const scaleHelmet = (k: Kit, dir: RedesignView) =>
  helmet(k, dir, CAP) +
  line(RIDGE[dir], INK, 8.4) +
  line(RIDGE[dir], CHROME.base, 5.4) +
  `<path d="${RIDGE[dir]}" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray=".1 6" stroke-linecap="round"/>`;
/** Three rows of them down its back, the topmost over the next. */
export const backScales = (dir: RedesignView) => {
  if (dir === "down") return "";
  const rows = [
    { y: 141, at: [-15, 0, 15] },
    { y: 129, at: [-22, -7.4, 7.4, 22] },
    { y: 117, at: [-15, 0, 15] },
  ];
  return dir === "up"
    ? rows
        .map(({ y, at }, i) =>
          at
            .map((x) =>
              group(
                scale(9.6, 18, i === 1 ? CREAM : GREEN),
                `translate(${100 + x} ${y})`,
              ),
            )
            .join(""),
        )
        .join("")
    : rows
        .map(({ y }, i) =>
          group(
            scale(8.4, 18, i === 1 ? CREAM : GREEN),
            `translate(${125 + [5, 3.6, 0][i]} ${y}) rotate(-24)`,
          ),
        )
        .join("");
};
