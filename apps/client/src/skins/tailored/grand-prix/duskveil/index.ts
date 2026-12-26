import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, fabric } from "../../fabric";
import { fold, sampled } from "../../folds";
import { ringEdges } from "../../props/tilted-ring";
import { checks, type OnCloth } from "../../stars-stripes/props/checks";
import type { Kit, Piece, TailoredCostume } from "../../types";
import { WRAITH_SLEEVE, wraithRobe, wraithSleeves } from "../../wraith";

const INK = "#22164a";
const BLACK = fabric("cotton", "#34323f", {
    light: "#8f8cab",
    deep: "#141220",
  }),
  MINT = fabric("cotton", "#8ff5e6", { light: "#e6fffa", deep: "#3fa8a6" }),
  LEATHER = fabric("cotton", "#6a4a3a", { light: "#c39a78", deep: "#38241e" });
const BRASS = { lit: "#fff0b8", mid: "#e8b34a", deep: "#8a5a20" };

// ---------------------------------------------------------------- The scarf
/** A length of the checkered scarf along a run, `wide` across. */
const length = (
  k: Kit,
  name: string,
  points: readonly Pt[],
  wide: number,
  squares: number,
) => {
  const N = 16,
    run = sampled(points, N + 1);
  const at: OnCloth = (s, t) => {
    const i = Math.min(N - 1, Math.floor(s * N)),
      f = s * N - i,
      [ax, ay] = run[i],
      [bx, by] = run[i + 1],
      [px, py] = run[Math.max(0, i - 1)],
      [qx, qy] = run[Math.min(N, i + 2)],
      long = Math.hypot(qx - px, qy - py) || 1,
      off = (t - 0.5) * wide;
    return [
      ax + (bx - ax) * f - ((qy - py) / long) * off,
      ay + (by - ay) * f + ((qx - px) / long) * off,
    ];
  };
  const edge = (t: number) =>
    Array.from({ length: 13 }, (_, i): Pt => at(i / 12, t));
  const first = run[0],
    last = run[N];
  return k.form(
    `${smooth(edge(0), false)}${smooth(edge(1).reverse(), false).replace("M", "L")}Z`,
    clothFill(k, name, MINT, [...first, ...last]),
    checks(at, squares, 2, BLACK.base) +
      line(smooth(edge(0.94), false), INK, 2.6, 0.22) +
      line(smooth(edge(0.12), false), "#ffffff", 1.2, 0.4),
  );
};
const END_WIDE = 12;
const wound = (k: Kit, dir: RedesignView) => {
  const round: readonly Pt[] =
    dir === "up"
      ? [
          [77, 110],
          [100, 121],
          [123, 110],
        ]
      : dir === "left"
        ? [
            [79, 109],
            [96, 121],
            [120, 109],
          ]
        : [
            [77, 110],
            [100, 122.6],
            [123, 110],
          ];
  return length(k, "round", round, 11, 9);
};
/** One end down the front, the other streaming out behind. */
const falling = (k: Kit, dir: RedesignView) =>
  dir === "up"
    ? ""
    : length(
        k,
        "front",
        [
          [88, 120],
          [84, 138],
          [87, 158],
        ],
        END_WIDE,
        6,
      );
const streaming = (k: Kit, dir: RedesignView) => {
  const runs: Record<RedesignView, readonly Pt[]> = {
    down: [
      [120, 116],
      [136, 118],
      [148, 126],
      [160, 124],
    ],
    left: [
      [118, 117],
      [134, 120],
      [146, 132],
      [162, 134],
    ],
    up: [
      [104, 120],
      [92, 130],
      [90, 146],
      [80, 158],
    ],
  };
  return length(k, "back", runs[dir], END_WIDE, 7);
};

// ----------------------------------------------------------------- The coat
const FRONTS: Record<"down" | "left", readonly Pt[]> = {
  down: [
    [109, 116],
    [109, 140],
    [111, 178],
  ],
  left: [
    [90, 116],
    [88, 140],
    [90, 178],
  ],
};
const button = (x: number, y: number) =>
  dot(x, y, 3, 3, INK) +
  dot(x, y, 2.1, 2.1, BRASS.mid) +
  dot(x - 0.6, y - 0.7, 0.8, 0.8, BRASS.lit);
const coat = (k: Kit, dir: RedesignView) => {
  if (dir === "up")
    return wraithRobe(
      k,
      dir,
      BLACK,
      line("M70 145Q100 153 130 145", INK, 8.4) +
        line("M70 145Q100 153 130 145", LEATHER.base, 5.4) +
        button(88, 148.6) +
        button(112, 148.6) +
        line("M100 152V180", BLACK.deep, 2.4),
    );
  const run = smooth(FRONTS[dir], false),
    x = dir === "left" ? 83 : 97;
  return wraithRobe(
    k,
    dir,
    BLACK,
    line(run, BLACK.deep, 4, 0.8) +
      line(run, BLACK.light, 1, 0.8) +
      [132, 144, 156].map((y) => button(x + 7, y)).join(""),
  );
};
const sleeve: Piece = (k) =>
  k.form(
    `${WRAITH_SLEEVE.edge}Z`,
    clothFill(k, "sleeve", BLACK, [116, 120, 150, 156]),
    fold(
      k,
      "sf",
      [
        [122, 122],
        [136, 134],
        [138, 156],
      ],
      9,
      BLACK,
    ) +
      flat(WRAITH_SLEEVE.cuff, LEATHER.base) +
      line("M126 148.6Q140 153.6 152 145.8", LEATHER.light, 1.4),
    { outline: WRAITH_SLEEVE.edge },
  );

// -------------------------------------------------------------- The goggles
const lens = (k: Kit, name: string) =>
  dot(0, 0, 11, 10.4, INK) +
  dot(
    0,
    0,
    9.2,
    8.6,
    k.linear(
      `${name}r`,
      [-8, -8, 8, 8],
      [
        [0, BRASS.lit],
        [0.5, BRASS.mid],
        [1, BRASS.deep],
      ],
    ),
  ) +
  dot(0, 0, 6.9, 6.4, INK) +
  dot(
    0,
    0,
    5.9,
    5.4,
    k.linear(
      name,
      [0, -6, 0, 6],
      [
        [0, "#3fa8a6"],
        [1, "#c8fff6"],
      ],
    ),
  ) +
  line("M-3.4 1L.6 -3.6M-.6 2.4L2.6 -1.4", "#ffffff", 1.5, 0.9);
const goggles = (k: Kit, dir: RedesignView) => {
  const edges = ringEdges(
    { head: "duskveil", brow: 65, nape: 78, tall: 6.4, thick: 0.6 },
    dir,
  );
  const at = (t: number) =>
    edges(t).map(([x, y]): Pt => [
      dir === "left" ? 103 + (x - 103) * 0.95 : 100 + (x - 100) * 0.97,
      y,
    ]);
  const strap =
    path(
      `${smooth(at(0), false)}${smooth([...at(1)].reverse(), false).replace("M", "L")}Z`,
      LEATHER.base,
    ) + line(smooth(at(0.3).slice(1, -1), false), LEATHER.light, 1.2, 0.8);
  if (dir === "up") return strap;
  if (dir === "left")
    return (
      strap + group(lens(k, "gl"), "translate(77 60) rotate(-8) scale(.74 1)")
    );
  return (
    strap +
    line("M94 57Q100 54 106 57", INK, 5) +
    line("M94 57Q100 54 106 57", LEATHER.base, 2.6) +
    group(lens(k, "gl"), "translate(87 58.6)") +
    group(lens(k, "gr"), "translate(113 58.6)")
  );
};

/** Duskveil "Ghost Driver": nobody saw who drove the old car; only a scarf in the wind. */
export const DUSKVEIL: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...wraithSleeves(view, sleeve),
      body: {
        over: (k) =>
          (dir === "up" ? "" : streaming(k, dir)) +
          coat(k, dir) +
          falling(k, dir) +
          wound(k, dir) +
          (dir === "up" ? streaming(k, dir) : ""),
      },
      flame: { over: (k) => goggles(k, dir) },
    };
  },
};
