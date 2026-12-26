import { dot, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, fabric } from "../../fabric";
import { lit } from "../../glow";
import { pheasantPlume } from "../../props/pheasant-plume";
import { pompom } from "../../props/war-helmet";
import { headPast } from "../../round-head";
import type { Kit } from "../../types";
import { GOLD, INK } from "./cloth";

/**
 * A woman warrior's headdress from the opera stage: a gilt band over the brow,
 * rows of silk pom-poms on springs above it and two long pheasant plumes.
 */
interface Fit {
  band: readonly Pt[];
  /** Each row of balls: its run, and how many. */
  rows: readonly (readonly [run: readonly Pt[], count: number, r: number])[];
  plumes: readonly (readonly Pt[])[];
}
const PLUME: readonly Pt[] = [
  [128, 54],
  [142, 36],
  [157, 27],
  [172, 28],
  [183, 39],
  [188, 55],
];
const over = (run: readonly Pt[]) => run.map(([x, y]): Pt => [200 - x, y]);
const FRONT: Fit = {
  band: [
    [48, 77],
    [80, 62.6],
    [100, 60.6],
    [120, 62.6],
    [152, 77],
  ],
  rows: [
    [
      [
        [84, 40],
        [100, 36],
        [116, 40],
      ],
      3,
      5,
    ],
    [
      [
        [68, 56],
        [82, 49],
        [100, 47],
        [118, 49],
        [132, 56],
      ],
      6,
      5.4,
    ],
  ],
  plumes: [PLUME, over(PLUME)],
};
const FITS: Record<RedesignView, Fit> = {
  down: FRONT,
  left: {
    band: [
      [48, 72],
      [80, 61.6],
      [100, 62],
      [120, 66.4],
      [152, 82],
    ],
    rows: [
      [
        [
          [84, 40],
          [98, 36],
          [114, 41],
        ],
        3,
        5,
      ],
      [
        [
          [70, 54],
          [84, 48],
          [100, 47],
          [116, 50.4],
          [130, 58],
        ],
        6,
        5.4,
      ],
    ],
    plumes: [
      [
        [122, 54],
        [137, 38],
        [152, 30],
        [166, 32],
        [177, 43],
        [182, 58],
      ],
    ],
  },
  up: {
    ...FRONT,
    band: [
      [46, 62],
      [78, 77],
      [100, 79],
      [122, 77],
      [154, 62],
    ],
  },
};
/** The black cap it is all sewn to, over the crown of the head. */
const CAP = fabric("silk", "#33202f", { light: "#8c6f92", deep: "#150a14" });
const spread = (run: readonly Pt[], count: number): Pt[] =>
  Array.from({ length: count }, (_, i) => {
    const at = (i / (count - 1)) * (run.length - 1),
      j = Math.min(run.length - 2, Math.floor(at)),
      t = at - j;
    return [
      +(run[j][0] + (run[j + 1][0] - run[j][0]) * t).toFixed(1),
      +(run[j][1] + (run[j + 1][1] - run[j][1]) * t).toFixed(1),
    ];
  });
export const headdress = (dir: RedesignView) => (k: Kit) => {
  const { band, rows, plumes } = FITS[dir],
    d = smooth(band, false);
  return (
    plumes.map((run, i) => pheasantPlume(k, `plume${i}`, run)).join("") +
    k.cut(
      line(`${d}V20H20Z`, INK, 7) +
        `<path d="${d}V20H20Z" fill="${clothFill(k, "cap", CAP, [60, 50, 140, 60])}"/>`,
      headPast(dir, 2),
    ) +
    rows
      .map(([run, count, r], row) =>
        spread(run, count)
          .map(([x, y], i) =>
            pompom(k, `ball${row}-${i}`, [x, y + 14], [x, y], r),
          )
          .join(""),
      )
      .join("") +
    k.cut(line(d, INK, 11.6), headPast(dir, 4)) +
    k.cut(
      line(d, GOLD.deep, 8.6) +
        line(d, GOLD.base, 6.6) +
        line(d, GOLD.lit, 1.4, 0.8),
      headPast(dir, 2.2),
    ) +
    spread(band, 7)
      .slice(1, -1)
      .map(
        ([x, y], i) =>
          dot(x, y + 0.4, 3, 3, INK) +
          (i % 2
            ? dot(x, y + 0.4, 2, 2, "#ff5a6e")
            : lit(dot(x, y + 0.4, 2, 2, "#a9f0ff"), "#a9f0ff", "twinkle")),
      )
      .join("")
  );
};
