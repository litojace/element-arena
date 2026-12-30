/** Tidefin's skills, each the water his fight draws (skill-fx/tidefin). */
import { CHARACTERS } from "@arena/shared";
import { bead, waterRope } from "../fx-bits/water";
import { pool } from "../skill-fx/tidefin/tide-double";
import { egg, pair, sign } from "./emblems";
import { fought } from "./fight-pen";
import type { Thing } from "./kit";
import { at, band, far, lin, oval, path, sky, solid, stroke } from "./paint";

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

/** One of his gills, a pink frond out of (0, 0) to the right, 30 long. */
const GILL =
  "M0 -2C4 -4 6 -6.500 9.500 -6C12 -8 16 -8 18 -6C22 -7.500 26 -5.500 26 -2.500C29.500 -2 29.500 2 26 2.500C26 5.500 22 7.500 18 6C16 8 12 8 9.500 6C6 6.500 4 4 0 2Z";
const gill = (x: number, y: number, turn: number, scale: number) =>
  at(
    x,
    y,
    turn,
    scale,
    solid(GILL, lin(["#ffb8d0", "#ff8fb4", "#e8668f"]), {
      edge: "#8c2752",
      turn,
      on: stroke(
        "M0 0H22M7 0L11 -3.500M7 0L11 3.500M14 0L19 -3.500M14 0L19 3.500",
        "#d9527f",
        1.5,
      ),
    }),
  );

/** The hose from his gills down to what it drinks from, half its width at each
 * spot: gulps on their way along it, its mouth opening wide. */
const HOSE = Array.from({ length: 49 }, (_, i) => {
  const t = i / 48,
    [a, b, c, d] = [
      (1 - t) ** 3,
      3 * t * (1 - t) ** 2,
      3 * t * t * (1 - t),
      t ** 3,
    ] as const;
  return {
    x: -5 * a + 38 * b + 18 * c + 43 * d,
    y: 11 * a + 12 * b + 44 * c + 46 * d,
    w:
      4 +
      6 * Math.max(0, (t - 0.8) / 0.2) ** 1.6 +
      [0.16, 0.5].reduce(
        (w, gulp) => w + 2.4 * Math.exp(-(((t - gulp) / 0.07) ** 2)),
        0,
      ),
  };
});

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
  // His gill drinks: a hose of water from a mouth of foam, gulps along it.
  "Gill Siphon": {
    el: "water",
    scene: () =>
      water(50, 4, 0.55) +
      far("M-2 52Q12 45 26 50T66 47V66H-2Z", "#17607e", "#08304c"),
    draw: () =>
      gill(4, 10, 74, 0.86) +
      gill(8, 6, -4, 0.86) +
      foam([
        [41.5, 35.5, 4],
        [47, 35.5, 3.6],
        [52, 38, 4.2],
        [55, 43, 3.4],
      ]) +
      fought(WATER_EDGE, (g) => waterRope(g, HOSE, COLOR)) +
      // Its open mouth, the water turning in it.
      at(
        44,
        46,
        4,
        1,
        solid(oval(0, 0, 5.4, 10.4), "#0b5f86", { edge: WATER_EDGE }) +
          stroke(
            "M1 -7C5 -3 4 5 0 6C-3 5 -3 -2 0 -3C2 -2 2 2 .5 2.500",
            "#7fe6ea",
            1.5,
          ),
      ) +
      foam([
        [36.5, 53.5, 3],
        [40.5, 56.5, 3.8],
        [46, 57.5, 3.4],
        [51, 54.5, 4],
        [54.5, 49.5, 3.4],
      ]),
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
