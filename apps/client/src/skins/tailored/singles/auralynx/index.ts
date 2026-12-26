import {
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, GOWN } from "../../alma-mexicana/garment";
import { fabric } from "../../fabric";
import { standCollar } from "../../grand-prix/props/race-suit";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { ringEdges } from "../../props/tilted-ring";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import { browPane, cuffPanes, LEAD, paneRow, roundWindow } from "./glass";

const INK = "#1a1a3a";
const LINEN = fabric("cotton", "#f6ecd6", {
    light: "#fffdf4",
    deep: "#b49a86",
  }),
  WOOL = fabric("cotton", "#2c3f9e", { light: "#8fa6f4", deep: "#17205c" });

const LONG = 0.68;
const { front, side, far } = ARM_POSES.auralynx;
const sleeves = pairOfSleeves(
  {
    fabric: LINEN,
    ink: INK,
    ease: [3, 4.4, 5],
    cuff: { fabric: WOOL, share: 0.24, line: LEAD.base, worn: cuffPanes },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
/** The robe: bleached linen under a wool yoke, one row of panes round its hem. */
const robe = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: GOWN,
    cloth: LINEN,
    ink: INK,
    sewnOn: (_, on) => {
      const c = frontOf(dir);
      return (
        paneRow(on, [150.6, 162], 10) +
        (dir === "up"
          ? ""
          : line(smooth(on.down(c, 124, 150), false), LINEN.deep, 1.6)) +
        flat(on.band(98, 124), WOOL.base) +
        line(on.level(124), WOOL.deep, 3.4) +
        line(on.level(122.6), WOOL.light, 1.1, 0.8)
      );
    },
  }) + standCollar(k, dir, WOOL, false);
const clasp = (k: Kit, dir: RedesignView) => {
  if (dir === "up") return "";
  const { x, y } = GOWN.on[dir === "left" ? "side" : "front"].spot(
    frontOf(dir),
    124,
  );
  return group(
    roundWindow(k),
    `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${dir === "left" ? ".82 1" : "1"})`,
  );
};
/** A band of lead round the brow, a drop of glass in the middle of it. */
const CIRCLET = {
  head: "auralynx",
  brow: 66,
  nape: 77,
  tall: 5.4,
  thick: 0.8,
} as const;
const circlet = (dir: RedesignView) => {
  const ring = ringEdges(CIRCLET, dir),
    // Its ends turn away with the head, just short of its outline.
    edges = (t: number) =>
      ring(t).map(([x, y]): Pt => [
        100 + (x - 100) * (dir === "left" && x > 100 ? 0.94 : 0.965),
        y,
      ]),
    [top, foot] = [edges(0), edges(1)];
  const drops: readonly (readonly [
    at: number,
    color: 0 | 1 | 2 | 3,
    size: number,
    wide: number,
  ])[] =
    dir === "left"
      ? [
          [0.35, 0, 1.1, 0.6],
          [3, 1, 0.66, 0.9],
          [5.4, 2, 0.66, 0.9],
        ]
      : dir === "up"
        ? [
            [2.6, 2, 0.66, 0.9],
            [5.4, 1, 0.66, 0.9],
          ]
        : [
            [1.6, 1, 0.66, 0.8],
            [4, 0, 1.1, 1],
            [6.4, 2, 0.66, 0.8],
          ];
  const along = (at: number) => {
    const i = Math.min(7, Math.floor(at)),
      t = at - i,
      mid = (j: number) => [
        (top[j]![0] + foot[j]![0]) / 2,
        (top[j]![1] + foot[j]![1]) / 2,
      ];
    const [a, b] = [mid(i), mid(i + 1)];
    return [a[0]! + (b[0]! - a[0]!) * t, a[1]! + (b[1]! - a[1]!) * t];
  };
  return (
    path(
      `${smooth(top, false)}${smooth([...foot].reverse(), false).replace("M", "L")}Z`,
      LEAD.base,
    ) +
    line(smooth(edges(0.32).slice(1, -1), false), LEAD.lit, 1.4) +
    drops
      .map(([at, color, size, wide]) => {
        const [x, y] = along(at);
        return group(
          browPane(color),
          `translate(${x!.toFixed(1)} ${y!.toFixed(1)}) scale(${(size * wide).toFixed(2)} ${size})`,
        );
      })
      .join("")
  );
};

/** Auralynx "Stained Glass": it mends old windows, and wears the panes left over. */
export const STAINED_GLASS: TailoredCostume = {
  whole: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: { over: (k) => robe(k, dir) + clasp(k, dir) },
      head: { over: () => circlet(dir) },
    };
  },
};
