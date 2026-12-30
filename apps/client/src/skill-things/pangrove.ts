/** Pangrove's skills, each as its fight draws it (skill-fx/pangrove). */
import { CHARACTERS } from "@arena/shared";
import { mixColour } from "../animation/colour-cycle";
import { soilOf } from "../fx-bits/soil";
import { flatPlate, plateOf } from "../skill-fx/pangrove/plate";
import { hole, sod } from "../skill-fx/pangrove/tunnel";
import { broadLeaf } from "../ultimate-fx/broad-leaf";
import { fought } from "./fight-pen";
import type { Thing } from "./kit";
import {
  at,
  band,
  far,
  lin,
  path,
  sky,
  solid,
  stroke,
  within,
  type Point,
} from "./paint";

/** Its grove: deep green, the light coming down through the leaves. */
const grove = (x = 14, y = 4, strength = 0.5) =>
  sky(["#2f7a62", "#1d5350", "#0b2630"], "#d6ff9e", x, y, strength);
const bushes = (y: number, top: string, foot: string) =>
  far(
    `M-2 ${y + 4}Q3 ${y - 4} 11 ${y}Q17 ${y - 7} 26 ${y - 1}Q33 ${y - 6} 40 ${y + 1}Q48 ${y - 5} 56 ${y}Q62 ${y - 3} 66 ${y + 3}V66H-2Z`,
    top,
    foot,
  );
const trunk = (x: number, wide: number) =>
  far(
    `M${x} -2H${x + wide}Q${x + wide - 1} 40 ${x + wide + 5} 66H${x - 5}Q${x + 1} 40 ${x} -2Z`,
    "#2a6a58/.8",
    "#123a3a/.8",
  );

const COLOR = CHARACTERS.pangrove.color;
const LEAF_EDGE = "#14331e",
  TONGUE_EDGE = "#6b1f3b",
  EARTH_EDGE = "#3a2413";
const PLATE = plateOf(COLOR);
const EARTH = { ...soilOf(mixColour(0x6e4c30, COLOR, 0.1)), ink: 0x3a2413 };

/** One of its plates, the way it flies: drawn larger, for a fine outline. */
const scaleBlade = (
  x: number,
  y: number,
  long: number,
  way: number,
  wide: number,
) =>
  at(
    x,
    y,
    0,
    0.6,
    fought(LEAF_EDGE, (g) =>
      flatPlate(g, 0, 0, long / 0.6, way, PLATE, 1, wide, 1.4),
    ),
  );

/** The flaps of turf round the burrow's mouth, those behind it first. */
const FAR = [0, 1, 2, 6, 7, 8],
  NEAR = [3, 4, 5];
const flaps = (which: number[]) =>
  at(
    32,
    42,
    0,
    "0.54 0.42",
    fought(EARTH_EDGE, (_, fx) => {
      const mouth = { x: 0, y: 0 };
      if (which === FAR) hole(fx, mouth, 32, EARTH, 1);
      for (const i of which)
        sod(
          fx,
          mouth,
          32,
          22,
          -Math.PI / 2 + ((i + 0.5) * Math.PI * 2) / 9,
          0.85,
          i,
          EARTH,
          1,
        );
    }),
  );
/** Pangrove's tail, going down after it: leaf over leaf, up to its tip. */
const scale = (x: number) =>
  path(
    `M${x - 5} 4C${x - 6} -4 ${x - 4} -8 ${x} -12C${x + 4} -8 ${x + 6} -4 ${x + 5} 4Z`,
    lin(["#cdf291", "#86d068@50", "#3f9a4c"], [0, 0, 0, 1]),
    `stroke="${LEAF_EDGE}" stroke-width="1"`,
  );
const TAIL = [
  [33, 53, 18],
  [31.5, 45, 17.5],
  [30, 38, 16.5],
  [31, 31, 15],
  [34, 24.5, 13],
  [39, 19, 11],
  [45, 16, 9],
  [51, 16.5, 6],
  [56, 20, 1.5],
] as const;
const tail = solid(band(TAIL), "#2c7a3e", {
  edge: LEAF_EDGE,
  w: 1.5,
  on:
    TAIL.slice(0, -1)
      .map(([x, y, wide], i) => {
        const [nx, ny] = TAIL[i + 1]!,
          turn = (Math.atan2(ny - y, nx - x) * 180) / Math.PI + 90;
        // A row of scales: one each side, one over them down the middle.
        return at(x, y, turn, wide / 16, scale(-7) + scale(7) + scale(0));
      })
      // Each lies over the next one down the tail.
      .reverse()
      .join("") +
    path("M0 32H64V64H0Z", lin(["#150d08/0", "#150d08/.95"], [0, 0, 0, 0.75])),
});
/** What of it still shows: all above the burrow's near rim. */
const DOWN = "M0 0H64V42H49A17 10.500 0 0 1 15 42H0Z";

const TREE = "M36 -4H56C54 14 54 36 60 68H32C38 38 37 16 36 -4Z";
/** The tongue as it winds up the tree: its tip, coming round from behind, then
 * the turns in front, the last of them out of the corner. */
const TURNS: Point[][] = [
  [
    [44, 13, 8],
    [36, 14, 8.5],
    [29, 12, 8],
    [24, 7.5, 5],
    [22, 4.5, 1.5],
  ],
  [
    [36.5, 29, 7],
    [40, 28, 9.5],
    [47, 23, 10],
    [53, 17.5, 9.5],
    [55, 15, 7],
  ],
  [
    [-6, 68, 13],
    [6, 58, 12.5],
    [17, 51, 11.5],
    [29, 47.5, 10.5],
    [41, 44, 10.5],
    [50, 38, 10],
    [55.5, 33, 7],
  ],
];
const wound = (turn: Point[]) =>
  solid(band(turn), lin(["#ffb3cb", "#f78fb0", "#d0607f"], [0.3, 0, 0.6, 1]), {
    edge: TONGUE_EDGE,
    w: 1.4,
    on:
      path(band(turn.map(([x, y, w]) => [x, y + w * 0.1, 1.7])), "#c65578") +
      path(
        band(turn.map(([x, y, w]) => [x - 0.6, y - w * 0.27, 1.3])),
        "#ffe3ec",
      ),
  });

/** The way each blade points (degrees), and the air behind it. */
const SWEPT = [-78, 42, 162];
const GUST = "M27 -2C26 -14 18 -23 6 -27C15 -20 20 -12 20 -2Z";

/** One blade along +x, 30 long: leaves in pairs, locked on their rib. */
const leafBlade = at(
  0,
  0,
  0,
  0.55,
  fought(LEAF_EDGE, (g) => {
    for (const [out, side, long] of [
      [5, -2, 18],
      [5, 2, 18],
      [15, -2, 19],
      [15, 2, 19],
      [25, -2, 18],
      [25, 2, 18],
      [33, 0, 21],
    ] as const) {
      const turn = side * 0.27 + 0.04,
        [c, s] = [Math.cos(turn), Math.sin(turn)];
      broadLeaf(
        g,
        out,
        side,
        { x: c * long, y: s * long },
        { x: s * long * 0.33, y: -c * long * 0.33 },
        { light: side < 0 ? 0.9 : 0.55 },
        1,
      );
    }
  }),
);

export const PANGROVE: Record<string, Thing> = {
  // Three plates raking round, a cut behind each.
  "Scale Swipe": {
    el: "nature",
    scene: () =>
      grove(10, 6, 0.6) +
      trunk(6, 9) +
      trunk(46, 7) +
      bushes(54, "#1f5a4c", "#0a2529"),
    draw: () =>
      at(
        29.5,
        32,
        -32,
        0.96,
        [0, 1, 2]
          .map((i) => {
            const r = 19 + i * 12,
              from = -1.56 + i * 0.13,
              to = 0.24,
              cut = Array.from({ length: 12 }, (_, n) => {
                const a = from + ((to - from) * n) / 11;
                return [
                  Math.cos(a) * r - 25,
                  Math.sin(a) * r + 8,
                  0.4 + (6.5 * n) / 11,
                ] as const;
              });
            const [x, y] = cut[11]!;
            return (
              path(band(cut), lin(["#eaffc0/.2", "#dcffa6"], [0, 0, 0.6, 1])) +
              scaleBlade(x - 1, y + 4, 21, to + Math.PI / 2, 0.27)
            );
          })
          .join(""),
      ),
  },
  // The tongue out of the corner, its sticky pad flat on a trunk.
  "Tongue Grapple": {
    el: "nature",
    scene: () => grove(12, 6, 0.6) + bushes(44, "#28695a", "#0e3133"),
    draw: () =>
      TURNS.slice(0, 1).map(wound).join("") +
      solid(TREE, lin(["#b98d5c", "#8a6240", "#573a2a"], [0, 0, 1, 0.1]), {
        edge: "#38231b",
        w: 1.4,
        on: stroke(
          "M43 -2Q45 8 43 15M49 22Q48 28 50 34M44 42Q46 52 42 64M51 46Q51 54 54 64",
          "#5f402c",
          1.5,
        ),
      }) +
      TURNS.slice(1).map(wound).join(""),
  },
  // The plates it sheds, a fan of blades, points out.
  "Scale Shrapnel": {
    el: "nature",
    size: 0.94,
    scene: () => grove(32, 60, 0.6) + bushes(12, "#3b8a6a/.5", "#1d5350/0"),
    draw: () =>
      [-2, 2, -1, 1, 0]
        .map((i) => {
          const a = i * 20.5;
          return at(
            32,
            57,
            a,
            1,
            path(
              "M0 0L-4 -25H4Z",
              lin(["#eaffc0/.75", "#d8ff9e/0"], [0, 0, 0, 1]),
            ) + scaleBlade(0, -36 - (i ? 0 : 2), 22, -Math.PI / 2, 0.25),
          );
        })
        .join(""),
  },
  // The burrow it comes up through, flaps of turf thrown back round it.
  Tunnel: {
    el: "nature",
    scene: () =>
      grove(14, 4, 0.7) +
      bushes(20, "#2f7a5c", "#17463f") +
      far("M-2 28Q30 22 66 28V66H-2Z", "#5fae55", "#1f5a3c"),
    draw: () => flaps(FAR) + within(DOWN, tail) + flaps(NEAR),
  },
  // Three blades of leaves locked on their ribs, turning.
  "Leaf Storm": {
    el: "nature",
    scene: () => grove(32, 32, 0.6),
    draw: () =>
      SWEPT.map((a) =>
        at(
          32,
          32,
          a,
          1,
          path(GUST, lin(["#eaffc0/0", "#eaffc0"], [0, 0, 0.8, 1])),
        ),
      ).join("") + SWEPT.map((a) => at(32, 32, a, 1, leafBlade)).join(""),
  },
};
