/** Wombolder's skills, each as his fight draws it (skill-fx/wombolder). */
import { CHARACTERS } from "@arena/shared";
import { heap, soilOf, tuft, turfOf } from "../fx-bits/soil";
import { roughStone } from "../fx-bits/stone";
import { boulder } from "../ultimate-fx/landslide";
import type { G } from "../fx-kits";
import { egg, sign } from "./emblems";
import { fought } from "./fight-pen";
import type { Thing } from "./kit";
import {
  at,
  contact,
  far,
  lin,
  path,
  sky,
  solid,
  stroke,
  within,
} from "./paint";

/** His outback: gold in the morning, so that the dark earth stands out. */
const outback = (x = 14, y = 6, strength = 0.7) =>
  sky(["#e2a65c", "#b87440", "#6b3c28"], "#ffe9ad", x, y, strength);
const plain = (y: number, top = "#c98a4e", foot = "#5f3726") =>
  far(`M-2 ${y + 2}Q18 ${y - 3} 36 ${y}T66 ${y}V66H-2Z`, top, foot);
const hills = (y: number, top: string, foot: string) =>
  far(
    `M-2 ${y}Q8 ${y - 9} 20 ${y - 3}T42 ${y - 5}T66 ${y - 2}V66H-2Z`,
    top,
    foot,
  );

const COLOR = CHARACTERS.wombolder.color;
const EARTH_EDGE = "#3a2413",
  EARTH = { ...soilOf(COLOR), ink: 0x3a2413 },
  TURF = turfOf(COLOR);
/** Earth is drawn larger and set down smaller, so that its outline is fine. */
const FINE = 0.62;
const earthwork = (draw: (g: G) => void) =>
  at(0, 0, 0, FINE, fought(EARTH_EDGE, draw));
const mound = (
  g: G,
  x: number,
  y: number,
  w: number,
  h: number,
  curl: number,
  seed: number,
) =>
  heap(
    g,
    { x: x / FINE, y: y / FINE },
    w / FINE,
    h / FINE,
    curl / FINE,
    seed,
    1,
    EARTH,
  );
const clod = (g: G, x: number, y: number, r: number, seed: number) =>
  roughStone(g, x / FINE, y / FINE, r / FINE, seed, EARTH, { sides: 6, seed });
const grass = (g: G, x: number, y: number, high: number, lean: number) =>
  tuft(g, { x: x / FINE, y: y / FINE }, high / FINE, lean / FINE, TURF);
const rock = (g: G, x: number, y: number, r: number, turn: number) =>
  boulder(g, { x: x / FINE, y: y / FINE }, r / FINE, turn);
const ROCK_EDGE = "#3d3a48";

/** His rump: a boulder with moss on it, a shell of long ago in its middle.
 * 38 wide, round (0, 0). */
const RUMP =
  "M-13 -16Q0 -19 13 -16L19 -7L18.500 8L11 16.500Q0 19 -11 16.500L-18.500 8L-19 -7Z";
const rump =
  solid(RUMP, "#9a99a6", {
    edge: ROCK_EDGE,
    w: 1.4,
    on:
      path("M-22 -20H-4L-9 -2L-13 8L-20 10Z", "#c6c5cd") +
      path("M20 -8L10 2L8 20H22Z", "#72707f") +
      path("M-20 9L-8 11L9 9L20 8V22H-20Z", "#72707f"),
  }) +
  solid(
    "M-17 -7Q-19 -18 -8 -20Q0 -23 9 -20Q19 -18 17 -7Q14 -4 11.500 -8Q8 -3 4 -8.500Q0 -4 -4 -8.500Q-8 -3 -11 -8Q-14 -4 -17 -7Z",
    lin(["#b6e27a", "#86bd52", "#5b9140"]),
    { edge: "#2f5226" },
  ) +
  solid(
    "M-8 5A8 8 0 1 1 8 5A8 8 0 1 1 -8 5Z",
    lin(["#fff3d6", "#ecd3a4", "#c79f6c"]),
    {
      edge: "#5b4030",
    },
  ) +
  stroke(
    "M.3 5.300A1.500 1.500 0 0 1 -2 3.800A2.900 2.900 0 0 1 3.300 3.900A4 4 0 0 1 -4.400 6.500",
    "#7d5636",
    1.3,
  );

/** The wave of earth he shoves, breaking to the right. */
const WAVE =
  "M3 56C8 48 10 34 18 23C26 11 43 7 53 17C57 21 58 27 56 32C52 26 46 24 42 28C37 33 41 45 52 56Z";

/** A wombat from the side, digging to the right: a round back, a heavy head
 * with its blunt snout, two small ears, a forepaw in the earth before it. */
const DIGGING_WOMBAT =
  egg(21, 36, 16.5, 14.5, -12) +
  egg(37, 28, 13, 11.5, 14) +
  egg(48.5, 32.5, 7.8, 6.4, 14) +
  egg(28.5, 17.5, 4, 4.6, -20) +
  egg(37.5, 15.8, 3.6, 4.2, 6) +
  egg(46, 44, 8.5, 4.2, 20);
const FUR = lin(["#fff0d2", "#f0cf9c", "#cf9f68"], [0.2, 0, 0.4, 1]);

/** A boomerang of carved wood, its elbow up, 56 wide round (0, 0). */
const BLADE =
  "M-27 17C-31 15 -31 10 -28 6C-22 -3 -14 -13 -6 -18C-2 -20.500 2 -20.500 6 -18C14 -13 22 -3 28 6C31 10 31 15 27 17C24 18.500 21 17 19 14C14 6 8 0 3 -4C1 -5.500 -1 -5.500 -3 -4C-8 0 -14 6 -19 14C-21 17 -24 18.500 -27 17Z";
const BANDS = "M-29 -2L-14 10L-11 6L-26 -6ZM-23 -9L-9 2L-7.500 0L-21 -11.500Z";
const boomerang =
  at(
    1,
    3,
    0,
    1,
    path(BLADE, "#7a4a24", 'stroke="#3a2413" stroke-width="1.800"'),
  ) +
  solid(BLADE, lin(["#ffd48c", "#e0a55c", "#b97b3c"]), {
    edge: EARTH_EDGE,
    w: 1.3,
  }) +
  within(
    BLADE,
    path(BANDS, "#3f8a43") + at(0, 0, 0, "-1 1", path(BANDS, "#357a3c")),
  ) +
  stroke("M-12 -10C-8 -14 -4 -16.500 0 -16.500S8 -14 12 -10", "#fff0c4", 1.8) +
  path(BLADE, "none", 'stroke="#3a2413" stroke-width="1.400"');

/** A broad pad and four toes. */
const PRINT =
  "M32 28C42 28 49 36 48 45C47 53 39 54 32 54S17 53 16 45C15 36 22 28 32 28Z" +
  egg(14.5, 25.5, 4.5, 6, -28) +
  egg(26, 17, 5, 6.8, -9) +
  egg(38.5, 17, 5, 6.8, 9) +
  egg(49.5, 25.5, 4.5, 6, 28);

export const WOMBOLDER: Record<string, Thing> = {
  // The boulder of his rump, shoving up a roll of earth, its turf still on.
  "Rump Bump": {
    el: "earth",
    scene: () =>
      outback(12, 6) + hills(34, "#c4824a/.8", "#7a4a2e") + plain(44),
    draw: () =>
      contact(28, 51, 22, 4) +
      stroke("M4 22H1M7 32H-1M6 42H1", "#fff0c4", 2.2, 'opacity=".7"') +
      at(27, 31, 10, 1.05, rump) +
      earthwork((g) => {
        mound(g, 40, 54, 30, 9, 3, 2);
        mound(g, 49, 54, 21, 17, 7, 4);
        grass(g, 41, 45, 8, 2);
        grass(g, 53, 37, 9, 4);
        clod(g, 58, 27, 3.2, 3);
        clod(g, 52, 18, 2.2, 8);
      }),
  },
  // A wombat half out of the floor, digging on, the ridge he pushed behind.
  "Burrow Rush": {
    el: "earth",
    scene: () =>
      outback(50, 6) +
      hills(22, "#c4824a/.8", "#7a4a2e") +
      plain(30, "#a9b45c", "#55632f"),
    draw: () =>
      earthwork((g) => {
        for (const [x, y, w, h] of [
          [4, 33, 8, 4],
          [9, 37, 12, 7],
          [15, 43, 17, 11],
        ] as const)
          mound(g, x, y, w, h, 1, x);
        grass(g, 8, 31, 7, -2);
      }) +
      contact(33, 56, 27, 4) +
      sign(DIGGING_WOMBAT, FUR, EARTH_EDGE) +
      earthwork((g) => {
        for (const [x, y, w, h, curl] of [
          [13, 52, 17, 13, -2],
          [52, 53, 15, 10, 4],
          [24, 56, 20, 13, -2],
          [40, 57, 22, 12, 3],
        ] as const)
          mound(g, x, y, w, h, curl, x);
        grass(g, 11, 43, 8, -3);
        for (const [x, y, r] of [
          [56, 38, 2.6],
          [58.5, 27, 1.9],
          [53, 19, 1.6],
        ] as const)
          clod(g, x, y, r, Math.round(x));
      }),
  },
  // His boomerang of carved wood, two green bands on each arm.
  "Bush Boomerang": {
    el: "earth",
    scene: () =>
      outback(50, 6, 0.8) +
      hills(50, "#8f9a4c", "#4b5a2c") +
      hills(58, "#66783a", "#2f3d22"),
    draw: () =>
      stroke("M8 44A27 27 0 0 1 14 14", "#fff4cf", 2.4, 'opacity=".75"') +
      stroke("M56 20A27 27 0 0 1 50 50", "#fff4cf", 2.4, 'opacity=".75"') +
      at(31, 31, -22, 0.9, boomerang),
  },
  // His footprint stamped into the floor, clods hopping round it.
  "Grudge Thump": {
    el: "earth",
    scene: () =>
      sky(["#e0a561", "#c07f49", "#87502f"], "#ffe9ad", 14, 6, 0.6) +
      far("M-2 13Q30 7 66 12V66H-2Z", "#d2965a/.8", "#8a5432/.8"),
    draw: () =>
      stroke(
        "M13 43L5 47L3 53M18 54L13 61M50 45L58 48L62 45M45 55L49 62M12 29L4 26M52 28L60 24",
        "#5b351f",
        1.8,
      ) +
      path(
        PRINT,
        "#f3cf98",
        'stroke="#f3cf98" stroke-width="4" stroke-linejoin="round" transform="translate(.8 1.400)"',
      ) +
      path(PRINT, "#3a2413", 'stroke="#3a2413" stroke-width="1.400"') +
      path(
        PRINT,
        lin(["#4b2e1c", "#6e4a2e", "#875c3a"]),
        'transform="translate(32 34) scale(.93 .92) translate(-31.400 -32.800)"',
      ) +
      earthwork((g) => {
        for (const [x, y, r] of [
          [8, 36, 3],
          [57, 35, 3.4],
          [53, 14, 2.4],
          [11, 16, 2.2],
        ] as const)
          clod(g, x, y, r, x);
      }),
  },
  // The wave of earth he shoves, breaking, boulders tumbling in it.
  Landslide: {
    el: "earth",
    scene: () =>
      outback(54, 6, 0.8) + hills(40, "#c4824a/.8", "#7a4a2e") + plain(52),
    draw: () =>
      contact(30, 57, 27, 3.5) +
      solid(WAVE, lin(["#a87a4c", "#7d5636", "#4d311e"]), {
        edge: EARTH_EDGE,
        w: 1.4,
        on:
          stroke("M8 58C14 46 16 36 23 27C31 17 43 15 50 20", "#c99a66", 3.2) +
          path(
            "M56 34C52 26 46 24 42 28C37 33 41 45 54 58H44C34 48 31 34 36 26C41 19 50 20 58 26Z",
            "#432c1b",
          ),
      }) +
      earthwork((g) => {
        mound(g, 9, 57, 13, 5, 0, 3);
        mound(g, 22, 58, 18, 7, 2, 8);
        mound(g, 37, 58, 18, 6, 2, 5);
        rock(g, 24, 38, 7.5, 0.4);
        rock(g, 31, 13, 5.5, 1.2);
        rock(g, 52, 42, 5, 2);
        rock(g, 48, 54, 6, 0.2);
      }),
  },
};
