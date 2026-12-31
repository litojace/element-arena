/** Sunbara's skills, each as its fight draws it (skill-fx/sunbara). */
import { CHARACTERS } from "@arena/shared";
import { sun } from "../skill-fx/sunbara/daybreak";
import { sunTones } from "../skill-fx/sunbara/sun-tones";
import { fruitTones, yuzu, yuzuWedge } from "../skill-fx/sunbara/yuzu";
import { littleSun } from "../ultimate-fx/sunlink";
import { fought } from "./fight-pen";
import type { Thing } from "./kit";
import {
  at,
  band,
  contact,
  far,
  glow,
  lin,
  oval,
  path,
  rad,
  sky,
  stroke,
  within,
  type Point,
} from "./paint";

const COLOR = CHARACTERS.sunbara.color,
  FRUIT = fruitTones(COLOR),
  SUN = sunTones(COLOR),
  HERE = { x: 0, y: 0 };
const EDGE = "#6b3310",
  LEAF_EDGE = "#28511c",
  STONE_EDGE = "#3f332c",
  WATER_EDGE = "#1d4d49";

/** Its golden hour: amber over brown, the light where the sun is. */
const goldenHour = (x = 14, y = 4, strength = 0.65, light = "#ffd98a") =>
  sky(["#b06a34", "#7a4024", "#3c1d17"], light, x, y, strength);
const meadow = (d: string, top: string, foot: string) =>
  far(`M-2 66V${d}V66Z`, top, foot);

/** The yuzu off its head, with its leaf at the stalk. */
const fruit = (x: number, y: number, r: number, turn: number) =>
  at(
    x,
    y,
    0,
    0.5,
    // The fight's leaf is cut away: at this size it needs a round one.
    within(
      oval(0, 0, r * 2 + 2),
      fought(EDGE, (g) => yuzu(g, 0, 0, r * 2, turn, FRUIT)),
    ),
  ) +
  at(
    x,
    y,
    (turn * 180) / Math.PI,
    r,
    path(
      "M0 -.92C.02 -1.32 .32 -1.56 .9 -1.56C.88 -1.08 .54 -.82 0 -.92Z",
      lin(["#a6dd6a", "#6cbf45", "#4b9a34"]),
      `stroke="${LEAF_EDGE}" stroke-width="${(1.6 / r).toFixed(3)}" stroke-linejoin="round"`,
    ) + stroke("M.08 -.98Q.4 -1.12 .66 -1.38", LEAF_EDGE, 0.05, 'opacity=".5"'),
  );
/** A drop of its juice, drawn out the way it came: down +y. */
const drop = (x: number, y: number, r: number, turn: number) =>
  at(
    x,
    y,
    turn,
    r / 4,
    path(
      "M-4 0A4 4 0 0 1 4 0C4 4 1.500 6 0 11C-1.500 6 -4 4 -4 0Z",
      lin(["#ffe873", "#ffc93a"]),
      `stroke="${EDGE}" stroke-width="${(5.6 / r).toFixed(2)}" stroke-linejoin="round"`,
    ),
  );

/** The spring from a little above: its middle, and half its width and depth. */
const BATH = { x: 32, y: 42, wide: 24.5, deep: 11.5 };
const pebbles = (from: number, to: number, count: number) =>
  Array.from({ length: count }, (_, i) => {
    const a = ((from + ((to - from) * i) / (count - 1)) * Math.PI) / 180,
      near = (Math.sin(a) + 1) / 2,
      [x, y] = [
        BATH.x + Math.cos(a) * BATH.wide,
        BATH.y + Math.sin(a) * BATH.deep,
      ],
      [rx, ry] = [4.3 + near * 1.5 + (i % 3) * 0.4, 2.9 + near * 1.6];
    return (
      path(
        oval(x, y + 0.8, rx, ry),
        "#6b625c",
        `stroke="${STONE_EDGE}" stroke-width="1.6"`,
      ) +
      path(
        oval(x, y, rx, ry),
        rad(["#e6dccb", i % 2 ? "#b3a797" : "#a19485", "#7f746a"]),
      )
    );
  }).join("");
/** A curl of steam rising from (x, y). */
const steam = (x: number, y: number, tall: number, way: 1 | -1) =>
  path(
    band(
      [0, 0.2, 0.4, 0.6, 0.8, 1].map((k): Point => [
        x + way * 3.4 * Math.sin(k * 6),
        y - tall * k,
        0.6 + 4.4 * Math.sin(Math.PI * (0.12 + 0.86 * k)),
      ]),
    ),
    lin(["#ffffff/.85", "#eafff6/.75", "#c9f3e2/.35"], [0, 0, 0, 1]),
  );

/** A petal of light on the ground, from the sun's foot out `turn` degrees. */
const petal = (turn: number, long: number, wide: number, tone: string) =>
  at(
    32,
    43,
    0,
    "1 .42",
    at(
      0,
      0,
      turn,
      1,
      path(
        `M0 6C${wide} ${long * 0.35} ${wide} ${long * 0.7} 0 ${long}C${-wide} ${long * 0.7} ${-wide} ${long * 0.35} 0 6Z`,
        tone,
      ),
    ),
  );

/** The seed of a sunflower, 40 long, its point up (-y), and its stripes. */
const SEED =
  "M0 -22C4.500 -15 10.500 -4 10.500 6C10.500 14.500 6 19 0 19C-6 19 -10.500 14.500 -10.500 6C-10.500 -4 -4.500 -15 0 -22Z";
const STRIPES =
  "M0 -17C1 -9 1.700 -2 1.700 5C1.700 10 1.100 14 0 16.500C-1.100 14 -1.700 10 -1.700 5C-1.700 -2 -1 -9 0 -17Z" +
  "M-2.700 -13C-4.500 -6 -5.200 0 -5 6C-4.900 10 -4.300 13 -3.200 15.500C-6 13.500 -7.800 10.500 -7.900 6C-7.900 0 -5.700 -7 -2.700 -13Z" +
  "M2.700 -13C5.700 -7 7.900 0 7.900 6C7.800 10.500 6 13.500 3.200 15.500C4.300 13 4.900 10 5 6C5.200 0 4.500 -6 2.700 -13Z";

/** The sunflower, 21 across half of it, round (0, 0). */
const petals = (long: number, shift: number, tone: string) =>
  Array.from({ length: 12 }, (_, i) =>
    at(
      0,
      0,
      i * 30 + shift,
      1,
      path(
        `M0 -6C5.500 -9 5 ${-long * 0.8} 0 ${-long}C-5 ${-long * 0.8} -5.500 -9 0 -6Z`,
        tone,
        `stroke="${EDGE}" stroke-width="1.3" stroke-linejoin="round"`,
      ),
    ),
  ).join("");
const SUNFLOWER =
  petals(21, 15, "#f08a24") +
  petals(19.5, 0, lin(["#ffe066", "#ffc53a"], [0, 0, 0, 1])) +
  `<circle r="8" fill="${rad(["#8a5228", "#6b3a1a", "#4a2712"])}" stroke="${EDGE}" stroke-width="1.3"/>` +
  Array.from({ length: 12 }, (_, i) => {
    const [a, d] = [i * 2.4, 1.75 * Math.sqrt(i + 0.6)];
    return `<circle cx="${(Math.cos(a) * d).toFixed(1)}" cy="${(Math.sin(a) * d).toFixed(1)}" r=".8" fill="#f08a24"/>`;
  }).join("");
/** The ribbon's way, from the yuzu over to the flower's far side. */
const RIBBON: Point[] = [
  [15, 18, 2],
  [21, 10.5, 5.5],
  [31, 7.5, 7],
  [41, 10, 7.4],
  [49, 15.5, 7.4],
  [55, 24, 7],
  [55, 34, 6],
  [48, 42, 5],
];

export const SUNBARA: Record<string, Thing> = {
  // A plump striped sunflower seed, point first, in its streak of sun.
  Sunseed: {
    el: "light",
    scene: () =>
      goldenHour(50, 8, 0.8) +
      meadow("48Q16 38 34 46T66 40", "#8f5a2c", "#4a2719") +
      meadow("57Q20 50 40 55T66 53", "#5f3a20", "#2a1511"),
    draw: () =>
      glow(38, 26, 24, "#ffe28a", 0.6) +
      path(
        "M7 57L25 27L37 39Z",
        lin(["#ffd24a@0", "#ffc23c/.25@100"], [1, 0, 0, 1]),
      ) +
      path(
        "M11 53L28 31L33 36Z",
        lin(["#fffbe0@0", "#fff0b0/.35@100"], [1, 0, 0, 1]),
      ) +
      at(
        39,
        25,
        45,
        1.08,
        path(
          SEED,
          "#4a332b",
          `stroke="#2e1a14" stroke-width="2.200" stroke-linejoin="round"`,
        ) + path(STRIPES, lin(["#fffaf0", "#fff1d6", "#e8cfa4"])),
      ),
  },
  // The yuzu off its head on the fly, shedding juice and a wedge.
  "Yuzu Toss": {
    el: "light",
    scene: () =>
      goldenHour(14, 6, 0.75) +
      meadow("44Q10 34 22 40Q34 30 48 38Q58 34 66 40", "#8a6a2c", "#43291a") +
      meadow("56Q24 48 66 55", "#5a3f20", "#261411"),
    draw: () =>
      glow(36, 31, 26, "#ffdf7a", 0.5) +
      drop(14.5, 44, 4.2, 52) +
      drop(9.5, 35, 2.6, 60) +
      drop(24.5, 54, 2.8, 36) +
      fruit(36, 31.5, 16.5, 0.05) +
      at(
        46,
        50,
        0,
        0.5,
        fought(EDGE, (g) => yuzuWedge(g, 0, 0, 20, 0.5, FRUIT, 1)),
      ),
  },
  // A hot bath in a rim of stones, yuzu bobbing in its steam.
  "Warm Spring": {
    el: "light",
    scene: () =>
      goldenHour(32, 14, 0.7) +
      meadow("34L10 20L20 29L34 14L48 28L56 21L66 32", "#8a4d30", "#4a2619") +
      meadow("44Q32 34 66 44", "#5c3a22", "#261411"),
    draw: () =>
      contact(32, 53, 32, 8) +
      pebbles(188, 352, 11) +
      `<ellipse cx="${BATH.x}" cy="${BATH.y}" rx="${BATH.wide - 1.5}" ry="${BATH.deep - 0.5}" fill="#4fae9d" stroke="${WATER_EDGE}" stroke-width="1.6"/>` +
      `<ellipse cx="${BATH.x}" cy="${BATH.y + 1.2}" rx="21" ry="8.800" fill="#8fd9c4"/>` +
      `<ellipse cx="${BATH.x}" cy="${BATH.y + 2}" rx="15" ry="5.800" fill="#c9f3e2"/>` +
      steam(18, 38, 26, 1) +
      steam(46, 37, 24, -1) +
      fruit(25, 40, 6.6, -0.3) +
      fruit(41, 43, 7.4, 0.25) +
      stroke("M18.500 44.500Q25 48.500 31.500 44.500", "#e6fff4", 1.8) +
      stroke("M33.500 48Q41 52.500 48.500 48", "#e6fff4", 1.8) +
      steam(33, 34, 30, 1) +
      pebbles(-4, 184, 10),
  },
  // The sun coming up out of the floor, its light opening in petals.
  Daybreak: {
    el: "light",
    scene: () =>
      sky(["#a8523f", "#b8683a", "#4a2219"], "#ffe39a", 32, 36, 0.9) +
      far(
        "M-2 26Q6 20 14 24Q22 18 28 24H-2ZM40 18Q46 12 54 16Q62 13 66 18V20H40Z",
        "#ffcf9a/.4",
        "#ffcf9a/.15",
      ) +
      far("M-2 43H66V66H-2Z", "#7c4426", "#2a1411"),
    draw: () =>
      glow(32, 38, 31, "#ffe28a", 0.7) +
      [-78, -52, -26, 0, 26, 52, 78]
        .map((turn) => petal(turn, 38, 8.5, "#ffb83a"))
        .join("") +
      [-65, -39, -13, 13, 39, 65]
        .map((turn) => petal(turn, 28, 4, "#fff0b8"))
        .join("") +
      at(
        32,
        43,
        0,
        0.4,
        fought(EDGE, (_, fx) => sun(fx, 0, 0, 1, Math.PI / 16, SUN, 1)),
      ) +
      path(
        "M2 43Q32 39.800 62 43Q32 46.200 2 43Z",
        "#fff0a8",
        `stroke="${EDGE}" stroke-width="1.2"`,
      ),
  },
  // A ribbon of sunlight from the yuzu to the sunflower it opens.
  Sunlink: {
    el: "light",
    scene: () =>
      goldenHour(50, 30, 0.6) +
      meadow("42Q18 32 36 40T66 36", "#7f6a2e", "#43291a") +
      meadow("54Q24 47 66 53", "#54401f", "#261411"),
    draw: () =>
      contact(34, 56, 24, 5) +
      glow(34, 38, 26, "#ffe28a", 0.4) +
      path(
        band(RIBBON),
        lin(["#ffe88a", "#ffc93a@55", "#ff9f2a"], [0, 0, 0.3, 1]),
        `stroke="${EDGE}" stroke-width="1.7" stroke-linejoin="round"`,
      ) +
      path(band(RIBBON, 0.4), "#fff6cf") +
      at(35, 38, 0, 0.98, SUNFLOWER) +
      at(
        46,
        12.5,
        0,
        0.94,
        fought(EDGE, (g) => littleSun(g, HERE, 5.5, 0.2, 1)),
      ) +
      fruit(13.5, 21, 7.6, -0.2),
  },
};
