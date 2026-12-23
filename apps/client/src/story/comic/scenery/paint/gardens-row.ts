/**
 * Teahouse Row (docs/story/chapter-3.md on claude/story-design, panels 4
 * and 15): the street of low houses under the moon. While Inkpurr's copies
 * play, things are out of place, in a picture of their own (`rowStrays`): a
 * hedge from the maze stands in the street with somebody's door leaning on
 * it, another door is up on a roof, a house is left with an open doorway.
 */
import { ROW_LAMP } from "../gardens-lights";
import { FRAME } from "../vale-frame";
import { castShade, css, ink, trace, type Ctx } from "./brush";
import { duskveilLantern, OWN_FLAME } from "./duskveil-lantern";
import { paperScreen, timber } from "./gardens-build";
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
  verge,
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
  MOON_X,
  eaveHook,
  emptyDoorway,
  house,
  houseShade,
  street,
  thrown,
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
      thrown(s, x0, x1, y - 4, 40);
    },
    6,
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

/** Another, lying on a roof's tiles where it slid to, its shade under it. */
function doorOnRoof(c: Ctx, x: number, y: number, w: number, h: number) {
  const laid = (g: Ctx, draw: () => void) => {
    g.save();
    // As steep as the tiles: its height is seen short, its top further back.
    g.transform(1, 0.13, -0.24, 0.6, x, y);
    draw();
    g.restore();
  };
  castShade(
    c,
    (s) =>
      laid(s, () => {
        s.beginPath();
        s.rect(-w / 2 - 1, -h + 4, w + 18, h + 14);
        s.fill();
      }),
    3,
  );
  laid(c, () => {
    timber(c, [
      [-w / 2 - 7, 0],
      [w / 2 + 7, 0],
      [w / 2 + 7, 9],
      [-w / 2 - 7, 9],
    ]);
    timber(c, [
      [-w / 2 - 7, -h - 7],
      [w / 2 + 7, -h - 7],
      [w / 2 + 7, 0],
      [-w / 2 - 7, 0],
    ]);
    paperScreen(c, -w / 2, -h, w * 0.72, h - 6, 4, 3);
  });
}

/** Between and behind the houses: trees in the grass, shrubs along it. */
function behind(c: Ctx) {
  verge(c, 0, W, KERB - 4, 44, 60);
  cloudTree(c, 640, KERB - 24, 430, 11, CHERRY, 1);
  cloudTree(c, 1420, KERB - 26, 400, 12, EVERGREEN, -1);
  cloudTree(c, 1600, KERB - 22, 330, 13, MAPLE, 1);
  cloudTree(c, 2255, KERB - 26, 450, 14, CHERRY, -1);
  cloudTree(c, 3035, KERB - 24, 410, 15, MAPLE, -1);
  for (const [x, s, seed] of [
    [590, 70, 1],
    [1340, 62, 2],
    [1514, 74, 3],
    [1672, 52, 4],
    [2205, 50, 5],
    [3080, 60, 6],
  ] as const)
    shrub(c, x, KERB - 8, s, 30 + seed, EVERGREEN);
}

/**
 * Duskveil's lantern set down on the cobbles (panel 4), the only light in
 * the street: the lantern is a picture over its light, as in the Yard.
 */
const SET_DOWN = { x: ROW_LAMP.lantern.x + 60, y: 727, s: 2.2 };
const setDown: Lamp = {
  x: SET_DOWN.x,
  y: SET_DOWN.y + 46,
  reach: 520,
  pool: { x: SET_DOWN.x, y: SET_DOWN.y + 83, rx: 430, ry: 74 },
  power: 1,
  halo: 170,
  shine: () => {},
};

/** Wick's window, the first lit again: at the third house's right. */
const WICKS = { house: 2, right: HOUSES[2].x1 };

type Group = "row" | "set" | "window";

function daylight(c: Ctx, lamps: Lamps<Group>) {
  const burn = (...l: Lamp[]) => lamps.add("row", ...l);
  behind(c);
  street(c);
  houseShade(c, HOUSES);
  HOUSES.forEach((h, i) =>
    house(c, h, (lamp) => {
      burn(lamp);
      if (i === WICKS.house && lamp.x > WICKS.right - 130)
        lamps.add("window", lamp);
    }),
  );
  lamps.add("set", setDown);
  petals(c, 700, KERB + 60, 150, 26, 40, 5);
  petals(c, 2280, KERB + 70, 170, 28, 46, 6);
  // Strings from eaves to eaves, over the gaps.
  for (const [left, right, n, seed] of [
    [1, 2, 5, 1],
    [2, 3, 3, 2],
    [3, 4, 3, 3],
  ] as const)
    burn(
      ...lanternString(
        c,
        eaveHook(c, HOUSES[left], 1, 12),
        eaveHook(c, HOUSES[right], -1, 12),
        18,
        n,
        15,
        seed,
      ),
    );
  // Low enough to stand clear of the strings.
  const stones = [
    [628, 21],
    [2262, 22],
    [3046, 23],
  ] as const;
  castShade(
    c,
    (s) => {
      for (const [x] of stones) thrown(s, x - 22, x + 22, KERB + 14, 30);
    },
    5,
  );
  for (const [x, seed] of stones)
    burn(stoneLantern(c, x, KERB + 16, 136, seed));
}

/** What the copies have moved: one door to a roof, one to a hedge. */
function strays(c: Ctx) {
  emptyDoorway(c, HOUSES[1], 2);
  doorOnRoof(c, 2000, 428, 104, 84);
  strayHedge(c, 1360, 1610, KERB + 44, 160);
  strayDoor(c, 1440, KERB + 56, 84, 156, -0.07);
}

const SCENE: NightScene<Group> = { w: W, h: H, daylight };

const STRAYS: NightScene = { w: W, h: H, daylight: strays };

const MOON = { x: MOON_X, y: H * 0.15, r: 40 };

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
/** The street with what was moved in it: a light on it falls on that too. */
const STRAYED: NightScene<Group> = {
  ...SCENE,
  daylight(c, lamps) {
    SCENE.daylight(c, lamps);
    strays(c);
  },
};
export const rowSetDown = (c: Ctx) => void paintLamplight(c, STRAYED, "set");
export const setDownLantern = (c: Ctx) =>
  duskveilLantern(c, SET_DOWN, { ...OWN_FLAME, throws: GARDEN.amber, air: 1 });
/** Only Wick's window burning, in the whole dark street. */
export const rowWindow = (c: Ctx) => void paintLamplight(c, SCENE, "window");
export const rowLit = (c: Ctx) => void paintLamplight(c, SCENE, "row");
