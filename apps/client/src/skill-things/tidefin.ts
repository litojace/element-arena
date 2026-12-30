/** Tidefin's skills, each the water his fight draws (skill-fx/tidefin). */
import { CHARACTERS } from "@arena/shared";
import { bead, waterRope } from "../fx-bits/water";
import { pool } from "../skill-fx/tidefin/tide-double";
import { egg, pair, sign } from "./emblems";
import { fought } from "./fight-pen";
import type { Thing } from "./kit";
import { at, band, far, lin, path, sky, solid, stroke } from "./paint";

/** His water: a deep blue-green, lit from the surface above. */
const water = (x = 14, y = 4, strength = 0.6) =>
  sky(["#1b7391", "#0e4668", "#061f38"], "#6fe6e0", x, y, strength);
/** A long low swell, or the bed of the river. */
const swell = (y: number, top: string, foot: string) =>
  far(
    `M-2 ${y + 2}Q8 ${y - 3} 18 ${y}T38 ${y}T58 ${y}T78 ${y}V66H-2Z`,
    top,
    foot,
  );

const COLOR = CHARACTERS.tidefin.color;
const WATER_EDGE = "#083048";

/** How thick the squirt is at `t` (0 its tail, 1 its round nose). */
const needle = (t: number) =>
  t < 0.8
    ? 0.05 + 0.95 * (t / 0.8) ** 1.7
    : Math.sqrt(Math.max(0, 1 - ((t - 0.8) / 0.2) ** 2));

/** An axolotl swimming, seen from above, its head up (-y): three gills laid
 * back on each side, four feet paddling, a long finned tail. */
const SWIMMING_AXOLOTL =
  egg(0, -15, 10, 8.4) +
  pair(12, -21, 7, 2.9, -40) +
  pair(14.5, -14, 6.8, 2.7, -4) +
  pair(12, -7, 5.6, 2.4, 34) +
  egg(0, 1, 5.6, 12) +
  pair(8, 4, 4.4, 2.3, 44) +
  pair(7, 15, 4.4, 2.3, 50) +
  "M-5 8H5C7.500 17 9 24 5 32C3 36 -1 38 -5 39C0 32 -3 27 -5 21C-6 16 -6 12 -5 8Z";
/** The strip of river under it, its banks uneven. */
const RIVER = band([
  [-7, 70, 18],
  [3, 60, 19],
  [10, 53, 16.5],
  [17, 46, 18],
  [23, 40, 16.5],
  [29, 34, 18.5],
  [35, 28, 17],
  [41, 22, 15],
]);
/** The same animal stood up, seen from in front. */
const STANDING_AXOLOTL =
  egg(0, -12, 17, 13.5) +
  pair(17.5, -23.5, 8.6, 4.6, -40) +
  pair(21.5, -12.5, 7.4, 4.2, -2) +
  pair(18.5, -2.5, 6.6, 3.8, 34) +
  egg(0, 9, 10, 11) +
  pair(9.4, 9, 3.4, 5.6, -24) +
  pair(5.6, 18, 5.2, 3.8);
/** The light through it, from the top left. */
const STANDING_LIT =
  egg(-2, -14, 13, 9.6) +
  pair(17.5, -24, 5.6, 2.3, -40) +
  pair(21.5, -13, 4.6, 2.1, -2) +
  pair(18.5, -3, 4, 1.9, 34);
/** Foam: round heads run together into one bank. */
const foam = (heads: readonly (readonly [number, number, number])[]) =>
  sign(
    heads.map(([x, y, r]) => egg(x, y, r, r)).join(""),
    "#b4ecec",
    WATER_EDGE,
    path(
      heads
        .map(([x, y, r]) => egg(x - r * 0.14, y - r * 0.2, r * 0.84, r * 0.8))
        .join(""),
      "#fbffff",
    ),
  );

/** A spot on his gill's stem, `t` 0 at its foot to 1 at its tip, and the way
 * the stem runs there. */
function stem(t: number) {
  const u = 1 - t,
    on = (a: number, b: number, c: number, d: number) =>
      a * u ** 3 + 3 * b * t * u * u + 3 * c * t * t * u + d * t ** 3,
    way = (a: number, b: number, c: number, d: number) =>
      (b - a) * u * u + 2 * (c - b) * t * u + (d - c) * t * t,
    dx = way(31, 29, 27, 34),
    dy = way(57, 42, 28, 16),
    long = Math.hypot(dx, dy);
  return {
    x: on(31, 29, 27, 34),
    y: on(57, 42, 28, 16),
    dx: dx / long,
    dy: dy / long,
  };
}
/** Its plumes: how far up the stem each pair leaves it, and how long it is. */
const PLUMES = [
  [0.24, 17],
  [0.52, 22],
  [0.8, 19],
] as const;
/** Each plume of it, the lowest first: rounded, leaning toward the tip. */
const FROND = [
  ...PLUMES.flatMap(([t, long]) =>
    [-1, 1].map((side) => {
      const { x, y, dx, dy } = stem(t),
        a = Math.atan2(dy, dx) + side * 1.05,
        // The inner side of the bend has less room.
        half = (side < 0 ? long : long * 0.95) / 2;
      return [
        x + Math.cos(a) * half,
        y + Math.sin(a) * half,
        half,
        5,
        (a * 180) / Math.PI,
      ] as const;
    }),
  ),
  [36.5, 11, 7, 4.6, -66] as const,
]
  .map(([x, y, long, wide, turn]) =>
    sign(
      egg(x, y, long, wide, turn),
      lin(["#ffb0cb", "#ff8fb4", "#ee6f98"], [0.2, 0, 0.6, 1]),
      "#8c2752",
      path(egg(x, y, long * 0.66, wide * 0.55, turn), "#ffcbdd"),
    ),
  )
  .join("");
const STEM = `M${Array.from({ length: 13 }, (_, i) => {
  const { x, y } = stem(i / 12);
  return `${x.toFixed(2)} ${y.toFixed(2)}`;
}).join("L")}`;

/** The stream winding up it: half turns, behind the gill and before it. */
const HALF_TURNS = 5;
function halfTurn(i: number) {
  const d = `M${Array.from({ length: 17 }, (_, k) => {
      const turn = i + k / 16,
        t = 0.03 + (0.94 * turn) / HALF_TURNS,
        wide = 7.6 - 2.2 * t,
        { x, y, dx, dy } = stem(t),
        across = Math.cos(turn * Math.PI) * wide,
        near = Math.sin(turn * Math.PI) * 2.4;
      return `${(x + dy * across - dx * near).toFixed(2)} ${(y - dx * across - dy * near).toFixed(2)}`;
    }).join("L")}`,
    wide = 5.2 - i * 0.2,
    before = i % 2 === 0;
  return (
    stroke(d, WATER_EDGE, wide + 2.2) +
    stroke(d, before ? "#3fc8e4" : "#1f93bb", wide) +
    (before
      ? stroke(d, "#dcfbff", wide * 0.24, 'transform="translate(-.3 -1.100)"')
      : "")
  );
}

/** The wave from its end: a steep back, a crest curling over a hollow. */
const WAVE =
  "M3 53C4 34 14 11 34 7C49 4 60 13 60 28C56 21 50 19 45 21C38 24 36 32 39 40C42 48 51 52 61 53C57 60 46 61 32 61C18 61 5 60 3 53Z";

export const TIDEFIN: Record<string, Thing> = {
  // One squirt of water: a heavy round head, a thin tail, two beads let go.
  "Tide Needle": {
    el: "water",
    scene: () =>
      water(50, 6, 0.7) +
      swell(48, "#1c6d8c", "#0b3a59") +
      swell(56, "#125070", "#072841"),
    draw: () =>
      at(
        44,
        22,
        -42,
        0.62,
        fought(WATER_EDGE, (g) => {
          const line = Array.from({ length: 25 }, (_, i) => {
            const t = 1 - (1 - i / 24) ** 1.5;
            return {
              x: 17 - (1 - t) * 78,
              y: 5 * Math.sin(t * 5) * (1 - t),
              w: 14 * needle(t),
            };
          });
          waterRope(g, line, COLOR);
          bead(g, -50, 12, 4.4, COLOR);
          bead(g, -66, -7, 3.2, COLOR);
        }),
      ),
  },
  // One of his gills, the water it drinks winding up it to its tip.
  "Gill Siphon": {
    el: "water",
    scene: () =>
      water(50, 4, 0.55) +
      far("M-2 52Q12 45 26 50T66 47V66H-2Z", "#17607e", "#08304c"),
    draw: () =>
      FROND +
      [1, 3].map(halfTurn).join("") +
      stroke(STEM, "#8c2752", 6.6) +
      stroke(STEM, "#dd5a86", 4.4) +
      [0, 2, 4].map(halfTurn).join("") +
      fought(WATER_EDGE, (g) => {
        bead(g, 47.6, 12.4, 2.5, COLOR);
        bead(g, 53.4, 19, 2, COLOR);
        bead(g, 56.5, 25.6, 1.5, COLOR);
      }),
  },
  // An axolotl at full swim, the river it brings running out behind it.
  "River Dash": {
    el: "water",
    scene: () =>
      water(12, 6, 0.5) +
      far("M-2 20Q20 12 40 20T66 16V66H-2Z", "#135673/.7", "#07263f"),
    draw: () =>
      solid(RIVER, lin(["#52d2e2", "#36b0cb", "#1f8cb0"]), {
        edge: WATER_EDGE,
        on: stroke("M-4 71L46 23", "#74e3ea", 4),
      }) +
      stroke(
        "M-8 60C-4 54 2 54 6 47C9 40 14 37 18 31C22 26 27 23 31 17M4 70C8 62 14 62 18 57C24 53 26 49 32 45C37 41 40 37 46 33",
        "#effdff",
        1.7,
      ) +
      at(
        37.5,
        27,
        45,
        0.74,
        sign(
          SWIMMING_AXOLOTL,
          lin(["#f2fffd", "#c9f7f5@50", "#8fe3ea"], [0, 0, 0.6, 1]),
          "#0b4660",
        ),
      ),
  },
  // His shape stood up in water, gills and all, out of a puddle.
  "Tide Double": {
    el: "water",
    scene: () => water(32, 10, 0.6) + swell(44, "#1a6684", "#082c47"),
    draw: () =>
      fought(WATER_EDGE, (g) => {
        const on = { x: 32, y: 54 };
        g.lineStyle(2.2, 0x083048).strokePoints(pool(on, 25, 1), true);
        g.fillStyle(0x1f86a8).fillPoints(pool(on, 25, 1), true);
        g.fillStyle(0x4fc0d6).fillPoints(pool(on, 25, 0.76), true);
      }) +
      at(
        32,
        33.5,
        0,
        0.9,
        sign(
          STANDING_AXOLOTL,
          lin(["#5fdcea", "#38b8d4", "#1f8db4"], [0.2, 0, 0.5, 1]),
          WATER_EDGE,
          path(STANDING_LIT, "#9ff3f0", 'opacity=".75"') +
            path(egg(-6, -20, 4.6, 2.4, -20), "#f4ffff"),
        ),
      ),
  },
  // A wall of water throwing its lip over.
  "Riptide Wave": {
    el: "water",
    size: 0.9,
    scene: () => water(52, 12, 0.8) + swell(46, "#1a6b89", "#0a3452"),
    draw: () =>
      solid(WAVE, lin(["#8ff0ee", "#3fc3dc", "#1583ab"], [0.6, 0, 0.3, 1]), {
        edge: WATER_EDGE,
        w: 1.2,
        on:
          path(
            "M45 21C38 24 36 32 39 40C42 48 51 52 61 53L60 61H34C26 50 24 38 28 28C32 20 40 17 45 21Z",
            "#1c86ac",
          ) +
          stroke(
            "M9 54C10 38 18 20 33 13M17 57C16 42 21 27 32 19",
            "#d6fbff",
            1.8,
          ),
      }) +
      foam([
        [28, 10.5, 2.8],
        [32, 8.5, 3.8],
        [38, 7.5, 3.6],
        [43.5, 8, 4.8],
        [49.5, 11, 4],
        [54, 14.5, 5],
        [57, 20.5, 4],
        [58, 25.5, 4.2],
        [57.5, 31, 2.6],
      ]) +
      foam([
        [6, 55, 3.4],
        [11, 56.5, 4.4],
        [18, 58, 3.6],
        [24, 57.5, 4.6],
        [31, 59, 3.6],
        [37, 58, 4.4],
        [44, 58.5, 3.6],
        [50, 56.5, 4.2],
        [56, 55.5, 3.6],
        [60.5, 54, 2.4],
      ]),
  },
};
