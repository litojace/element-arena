/**
 * Teahouse Row (docs/story/chapter-3.md on claude/story-design, panels 4
 * and 15): the street of low houses under the moon. While Inkpurr's copies
 * play, things are out of place, in a picture of their own (`rowStrays`): a
 * hedge from the maze stands in the street with somebody's door leaning on
 * it, another door is up on a roof, a house is left with an open doorway.
 */
import { FRAME } from "../vale-frame";
import { castShade, css, ink, trace, type Ctx } from "./brush";
import { paperScreen, timber, timberPost } from "./gardens-build";
import { lanternString, stoneLantern } from "./gardens-lanterns";
import { GARDEN } from "./gardens-palette";
import {
  CHERRY,
  EVERGREEN,
  MAPLE,
  cloudTree,
  leafEdge,
  leafage,
  petals,
  shrub,
} from "./gardens-plants";
import {
  crescentMoon,
  farHills,
  mist,
  moonClouds,
  nightSky,
} from "./gardens-sky";
import {
  KERB,
  emptyDoorway,
  house,
  houseShade,
  street,
  type House,
} from "./gardens-street";
import {
  paintLamplight,
  paintMoonlit,
  type Lamp,
  type Lamps,
  type NightScene,
} from "./night";

const { w: W, h: H } = FRAME;

const HOUSES: readonly House[] = [
  {
    x0: 90,
    x1: 560,
    tall: 218,
    bays: ["screen", "door", "lattice"],
    roof: 128,
    cloth: GARDEN.lanterns[4],
    seed: 1,
  },
  {
    x0: 700,
    x1: 1290,
    tall: 226,
    bays: ["lattice", "screen", "door", "screen"],
    roof: 120,
    upper: { from: 0.14, to: 0.82, tall: 112 },
    cloth: GARDEN.maple,
    seed: 2,
  },
  {
    x0: 1700,
    x1: 2180,
    tall: 214,
    bays: ["screen", "door", "screen"],
    roof: 140,
    cloth: GARDEN.water,
    seed: 3,
  },
  {
    x0: 2330,
    x1: 2960,
    tall: 230,
    bays: ["screen", "lattice", "door", "screen"],
    roof: 116,
    upper: { from: 0.3, to: 0.94, tall: 104 },
    cloth: GARDEN.lanterns[1],
    seed: 4,
  },
  {
    x0: 3110,
    x1: 3640,
    tall: 216,
    bays: ["lattice", "door", "screen"],
    roof: 132,
    cloth: GARDEN.moss,
    seed: 5,
  },
];

/** The hedge the copies carried here: its front, its top, its foot's shade. */
function strayHedge(c: Ctx, x0: number, x1: number, y: number, h: number) {
  castShade(
    c,
    (s) => {
      s.beginPath();
      s.moveTo(x0 - 4, y - 6);
      s.lineTo(x1, y - 6);
      s.lineTo(x1 + 70, y + 44);
      s.lineTo(x0 + 50, y + 44);
      s.closePath();
      s.fill();
    },
    10,
  );
  const back = 26;
  const front = [
    [x0, y],
    [x1, y],
    [x1, y - h],
    [x0, y - h],
  ] as const;
  trace(c, front);
  c.fillStyle = css(GARDEN.hedge);
  c.fill();
  leafage(
    c,
    { x: x0, y: y - h, w: x1 - x0, h },
    71,
    11,
    (_, py) => 0.46 - ((py - y + h) / h) * 0.42,
  );
  trace(c, front);
  ink(c, 1.8, 0.6);
  const lid = [
    [x0, y - h],
    [x1, y - h],
    [x1 - 16, y - h - back],
    [x0 + 16, y - h - back],
  ] as const;
  trace(c, lid);
  c.fillStyle = css(GARDEN.hedgeLit);
  c.fill();
  leafage(c, { x: x0, y: y - h - back, w: x1 - x0, h: back }, 72, 9, () => 0.8);
  trace(c, lid);
  ink(c, 1.6, 0.55);
  leafEdge(c, [x0, y - h], [x1, y - h], 9, 73, GARDEN.hedge);
}

/** Somebody's sliding door, off its rails, leaning `tilt` radians. */
function strayDoor(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  tilt: number,
) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  timber(c, [
    [-w / 2 - 7, -h - 7],
    [w / 2 + 7, -h - 7],
    [w / 2 + 7, 0],
    [-w / 2 - 7, 0],
  ]);
  paperScreen(c, -w / 2, -h, w, h * 0.72, 3, 4);
  c.restore();
}

/** Between and behind the houses: trees, and the maze's edge. */
function behind(c: Ctx) {
  cloudTree(c, 640, KERB - 30, 430, 11, CHERRY, 1);
  cloudTree(c, 1420, KERB - 40, 400, 12, EVERGREEN, -1);
  cloudTree(c, 1600, KERB - 24, 330, 13, MAPLE, 1);
  cloudTree(c, 2255, KERB - 34, 450, 14, CHERRY, -1);
  cloudTree(c, 3035, KERB - 30, 410, 15, MAPLE, -1);
  for (const [x, s, seed] of [
    [600, 70, 1],
    [1340, 62, 2],
    [1520, 84, 3],
    [1650, 58, 4],
    [2240, 66, 5],
    [3040, 74, 6],
  ] as const)
    shrub(c, x, KERB - 8, s, 30 + seed, EVERGREEN);
}

function daylight(c: Ctx, lamps: Lamps<"row">) {
  const burn = (...l: Lamp[]) => lamps.add("row", ...l);
  behind(c);
  street(c);
  houseShade(c, HOUSES);
  for (const h of HOUSES) house(c, h, burn);
  // The post its neighbour's string hangs from, the gap being wide.
  timberPost(c, 1650, KERB + 8, 282, 9);
  petals(c, 700, KERB + 60, 150, 26, 40, 5);
  petals(c, 2280, KERB + 70, 170, 28, 46, 6);
  // Strings from house to house, over the gaps.
  for (const [a, b, y, n, seed] of [
    [1330, 1650, 400, 5, 1],
    [2160, 2360, 452, 3, 2],
    [2940, 3150, 452, 3, 3],
  ] as const)
    burn(...lanternString(c, [a, y], [b, y], 40, n, 17, seed));
  for (const [x, h, seed] of [
    [628, 176, 21],
    [2262, 176, 22],
    [3046, 170, 23],
  ] as const)
    burn(stoneLantern(c, x, KERB + 16, h, seed));
}

/** What the copies have moved: one door to a roof, one to a hedge. */
function strays(c: Ctx) {
  emptyDoorway(c, HOUSES[1], 2);
  strayDoor(c, 2010, KERB - 268, 62, 96, 0.16);
  strayHedge(c, 1360, 1610, KERB + 44, 176);
  strayDoor(c, 1440, KERB + 56, 84, 170, -0.07);
}

const SCENE: NightScene<"row"> = { w: W, h: H, daylight };

const STRAYS: NightScene = { w: W, h: H, daylight: strays };

const MOON = { x: W * 0.4, y: H * 0.15, r: 40 };

/** Far: the sky over the roofs, the moon behind them. */
export function rowFar(c: Ctx) {
  nightSky(c, H * 0.6, 8);
  moonClouds(
    c,
    [
      [W * 0.2, H * 0.2, 44],
      [W * 0.52, H * 0.11, 34],
      [W * 0.68, H * 0.24, 52],
      [W * 0.86, H * 0.15, 40],
    ],
    71,
  );
  crescentMoon(c, MOON.x, MOON.y, MOON.r);
  farHills(c, H * 0.6, 15);
  mist(c, H * 0.62, 70, 0.5, 19);
}

export const rowUnlit = (c: Ctx) => paintMoonlit(c, SCENE);
export const rowStrays = (c: Ctx) => paintMoonlit(c, STRAYS);
export const rowLit = (c: Ctx) => void paintLamplight(c, SCENE, "row");
