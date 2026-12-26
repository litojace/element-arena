import {
  dot,
  group,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, fabric } from "../../fabric";
import { fold, headShade } from "../../folds";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { garment, GOWN, sideOf, type Side } from "../garment";
import { ASIDE, stickInPaw } from "../held";
import { garland } from "../props/embroidery";
import { dahlia, marigold, SCARLET, VIOLET } from "../props/flowers";
import { AMBER, monarch, NIGHT, ORANGE, RUST, SPOT } from "../props/monarch";
import { wreath } from "../props/wreath";
import { wings } from "./wings";

const INK = "#3a1218";
const BLACK = fabric("cotton", "#33242e", {
    light: "#7d6578",
    deep: "#160b14",
  }),
  CREAM = fabric("cotton", "#fff1d8", { light: "#ffffff", deep: "#c29a90" }),
  FLAME = fabric("cotton", ORANGE, { light: "#ffd08a", deep: RUST });

const { front, side } = ARM_POSES.lumoth;
const sleeves = sleevesPawOut(
  {
    fabric: CREAM,
    ink: INK,
    ease: [2.6, 3, 3.6],
    cuff: { fabric: FLAME, share: 0.16, line: NIGHT },
  },
  { front, side, long: 0.74 },
);
/** The quechquémitl: a cape of two cloths joined, one point before and one behind. */
const CAPE: Record<Side, { shape: string; edge: readonly Pt[] }> = {
  front: {
    shape:
      "M85 106Q72 111 65 121Q61 127 60 134Q80 143 100 158Q120 143 140 134Q139 127 135 121Q128 111 115 106Z",
    edge: [
      [60, 134],
      [79, 143.4],
      [100, 158],
      [121, 143.4],
      [140, 134],
    ],
  },
  side: {
    shape:
      "M87 106Q77 112 71 124Q65 138 61 155Q82 149 101 138Q120 146 140 152Q136 132 124 120Q119 111 113 106Z",
    edge: [
      [61, 155],
      [82, 149],
      [101, 138.6],
      [120, 146],
      [140, 152],
    ],
  },
};
const lifted = (edge: readonly Pt[], by: number) =>
  edge.map(([x, y]): Pt => [100 + (x - 100) * (1 - by * 0.006), y - by]);
const straight = (points: readonly Pt[]) =>
  `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;
/** White spots in the black, orange cells above it: a monarch's own margin. */
const border = (edge: readonly Pt[]) => {
  const spots = edge.slice(1).flatMap(([x, y], i) => {
    const [ax, ay] = edge[i];
    return [0.12, 0.37, 0.62, 0.87].map((t): Pt => [
      ax + (x - ax) * t,
      ay + (y - ay) * t,
    ]);
  });
  return (
    line(straight(lifted(edge, 9)), AMBER, 1.4) +
    line(straight(lifted(edge, 6.4)), ORANGE, 4.6) +
    line(
      lifted(spots, 6.4)
        .map(([x, y]) => `M${x.toFixed(1)} ${(y - 2.6).toFixed(1)}v5.2`)
        .join(""),
      NIGHT,
      1.3,
    ) +
    line(straight(edge), NIGHT, 8.4) +
    lifted(spots, 1.9)
      .map(([x, y], i) => dot(x, y, i % 2 ? 1 : 1.4, i % 2 ? 1 : 1.4, SPOT))
      .join("")
  );
};
const cape = (k: Kit, dir: RedesignView) => {
  const { shape, edge } = CAPE[sideOf(dir)],
    x = dir === "left" ? 82 : 100;
  return (
    line(smooth(lifted(edge, -1.6), false), CREAM.deep, 4, 0.5) +
    k.form(
      shape,
      clothFill(k, "cape", BLACK, [66, 116, 134, 146]),
      [-1, 1]
        .map((way, i) =>
          fold(
            k,
            `c${i}`,
            [
              [x + way * 14, 120],
              [x + way * 22, 132],
              [x + way * 30, 146],
            ],
            6 * way,
            BLACK,
            { depth: 0.6 },
          ),
        )
        .join("") +
        border(edge) +
        // Satin-stitched butterflies' own flowers round the neck.
        group(
          garland(GOWN.on[sideOf(dir)], 122.6, { count: 7, size: 0.9 }),
          "",
        ) +
        headShade(k, BLACK, [106, 122]),
      { outline: shape.replace(/Z$/, "") },
    )
  );
};
/** A sprig of oyamel, the firs they winter in, two of them resting on it. */
/** Its own paw under this skin's tint. */
const PAW = {
  fur: { lit: "#f2d6b4", mid: "#dfac90", deep: "#ce8c7e", ink: INK },
};
/** In profile it leans further ahead: its needles are wide, and stay off the mouth. */
const SPRIG = {
  ...ASIDE,
  left: { ...ASIDE.left, foot: [75.3, 149.2], top: [5.4, 102.1] },
} satisfies typeof ASIDE;
const sprig = stickInPaw(
  "sprig",
  PAW,
  (_, long) => {
    const needles = Array.from({ length: 11 }, (__, i) => {
      const y = -long * 0.42 - i * ((long * 0.6) / 11),
        wide = 13 - i * 0.8;
      return `M0 ${y.toFixed(1)}L${-wide} ${(y - 7).toFixed(1)}M0 ${y.toFixed(1)}L${wide} ${(y - 7).toFixed(1)}`;
    }).join("");
    const stem = `M0 0V${-long}`;
    return (
      line(stem + needles, INK, 6) +
      line(needles, "#1f7a4d", 3.4) +
      line(needles, "#7fd08a", 1, 0.8) +
      line(stem, "#8a5230", 3) +
      line(`M-.8 0V${-long}`, "#d29a66", 0.9) +
      group(monarch(0.92), `translate(-1 ${-long * 0.72}) rotate(-14)`) +
      group(monarch(0.72), `translate(2 ${-long - 2}) rotate(16)`)
    );
  },
  SPRIG,
);

/**
 * Lumoth "Monarca": one of the monarchs that winter in the firs of Michoacán,
 * its wings' own margin woven round its quechquémitl.
 */
export const LUMOTH: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, CREAM),
      ...holding(sleeves(view), sprig(view)),
      wings: { keep: "", over: (k) => wings(k, dir) },
      body: {
        over: (k) =>
          garment(k, dir, {
            cut: GOWN,
            cloth: CREAM,
            ink: INK,
            sewnOn: (_, on) =>
              line(on.level(163), NIGHT, 5) +
              line(on.level(159.6), ORANGE, 2.4) +
              garland(on, 154.6, { count: 11, size: 0.8 }),
          }) + cape(k, dir),
      },
      head: {
        over: (k) =>
          wreath(dir, {
            ring: { head: "lumoth", brow: 68, nape: 74, tall: 6, thick: 1 },
            ink: INK,
            green: "#2f8a55",
            flowers: [
              dahlia(k, SCARLET),
              marigold(k),
              dahlia(k, VIOLET),
              marigold(k),
            ],
          }) +
          (dir === "up"
            ? ""
            : group(
                monarch(1.12),
                dir === "left"
                  ? "translate(74 58) rotate(-22) scale(.8 1)"
                  : "translate(100 60)",
              )),
      },
    };
  },
};
