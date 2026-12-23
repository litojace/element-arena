/**
 * Two walls of Inkwell Gardens near enough to stand at (docs/story/
 * chapter-3.md on claude/story-design), by moonlight, their middle clear:
 *
 * - `gardens-doorway` (panel 5a): a door in Teahouse Row left open on a dark
 *   room, where Wick stands; `-lit`: its lantern burning again;
 * - `gardens-workshop` (panel 6a): the Lantern Workshop's long white wall,
 *   lanterns nobody has finished along its eaves, for a shadow to be on.
 */
import { FRAME } from "../vale-frame";
import {
  castShade,
  clamp01,
  css,
  fbm,
  hash01,
  mix,
  texture,
  tone,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { paperScreen, stoneBlock, timber } from "./gardens-build";
import { cobbleAt } from "./gardens-hill";
import { paperLantern } from "./gardens-lanterns";
import { GARDEN } from "./gardens-palette";
import { petals, tuft } from "./gardens-plants";
import { cloths, darkRoom } from "./gardens-street";
import {
  paintLamplight,
  paintMoonlit,
  type Lamp,
  type NightScene,
} from "./night";

const { w: W, h: H } = FRAME;

/** Where the wall meets the street. */
const FOOT = 716;

/** The street's cobbles right at the wall, seen from standing height. */
function paving(c: Ctx) {
  texture(c, 0, FOOT - 4, W, H - FOOT + 4, 1, (px, py) => {
    const z = 330 / (py - FOOT + 150),
      x = (px - W / 2) * z,
      d = z * 420;
    const { edge, id } = cobbleAt(x, d, 74);
    let col = tone(GARDEN.cobble, (id - 0.5) * 0.34 + 0.02);
    col = tone(col, (valueNoise(x / 6, d / 6, 9) - 0.5) * 0.2);
    if (edge < 0.12)
      col = mix(GARDEN.cobbleJoint, col, clamp01(edge / 0.12) * 0.85);
    if (edge < 0.1 && fbm(x / 90, d / 70, 29, 2) > 0.55)
      col = mix(col, GARDEN.moss, 0.55);
    // The wall's own shade lies along its foot.
    return [...tone(col, -0.42 * clamp01(1 - (py - FOOT) / 46)), 255];
  });
}

/** Limewash over clay: cloudy, streaked by rain, dirty at its foot. */
function limewash(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  col: RGB,
) {
  texture(c, x, y, w, h, 1, (px, py) => {
    const v = (py - y) / h;
    const cloud = fbm(px / 210, py / 150, 44, 4) - 0.5,
      streak = fbm(px / 15, py / 420, 45, 3) - 0.5;
    const wash = tone(col, cloud * 0.24 + streak * 0.1 * (1 - v));
    const foot = clamp01((v - 0.84) / 0.16) * fbm(px / 60, py / 24, 46, 3);
    return [...mix(wash, GARDEN.stoneShade, foot * 0.9), 255];
  });
}

/** The dark under the eaves, softer the lower it falls. */
function eaves(c: Ctx, h: number) {
  const shade = c.createLinearGradient(0, 0, 0, h);
  shade.addColorStop(0, css(GARDEN.timberDeep, 0.78));
  shade.addColorStop(0.45, css(GARDEN.timberDeep, 0.3));
  shade.addColorStop(1, css(GARDEN.timberDeep, 0));
  c.fillStyle = shade;
  c.fillRect(0, 0, W, h);
}

const beam = (c: Ctx, x0: number, x1: number, y: number, h: number) =>
  timber(
    c,
    [
      [x0, y],
      [x1, y],
      [x1, y + h],
      [x0, y + h],
    ],
    2,
  );
const post = (c: Ctx, x: number, w: number, y0 = -10, y1 = FOOT) =>
  timber(
    c,
    [
      [x - w / 2, y0],
      [x + w / 2, y0],
      [x + w / 2, y1],
      [x - w / 2, y1],
    ],
    2,
  );

/** The doorway: its sides, and the lintel over it. */
const DOOR = { x0: 1530, x1: 2070, top: 74 };

function doorway(c: Ctx) {
  paving(c);
  limewash(c, 0, 0, W, FOOT, GARDEN.plasterShade);
  // Screens over a boarded foot, either side.
  for (let i = -3; i <= 2; i++) {
    const x = i < 0 ? DOOR.x0 - 40 + i * 470 : DOOR.x1 + 40 + i * 470;
    paperScreen(c, x + 26, 110, 418, 356, 4, 4);
    timber(
      c,
      [
        [x + 26, 494],
        [x + 444, 494],
        [x + 444, FOOT - 12],
        [x + 26, FOOT - 12],
      ],
      2,
    );
    post(c, i < 0 ? x : x + 470, 34);
  }
  const wide = DOOR.x1 - DOOR.x0;
  c.save();
  c.beginPath();
  c.rect(DOOR.x0, DOOR.top, wide, FOOT - DOOR.top + 6);
  c.clip();
  darkRoom(c, DOOR.x0, DOOR.top, wide, FOOT - DOOR.top + 6);
  // Darker still toward its sides: the middle is the way out.
  const deep = c.createRadialGradient(1800, 470, 90, 1800, 470, 430);
  deep.addColorStop(0, css(GARDEN.timberDeep, 0));
  deep.addColorStop(1, css(tone(GARDEN.timberDeep, -0.6), 0.72));
  c.fillStyle = deep;
  c.fillRect(DOOR.x0, DOOR.top, wide, FOOT);
  c.restore();
  cloths(c, DOOR.x0 + 4, DOOR.top, wide - 8, 118, GARDEN.lanterns[4], 7);
  post(c, DOOR.x0 - 20, 42);
  post(c, DOOR.x1 + 20, 42);
  beam(c, -10, W + 10, DOOR.top - 34, 38);
  eaves(c, 210);
  castShade(
    c,
    (s) => {
      s.beginPath();
      s.rect(DOOR.x0 - 46, FOOT + 30, wide + 92, 22);
      s.fill();
    },
    9,
  );
  stoneBlock(
    c,
    [
      [DOOR.x0 - 40, FOOT - 8],
      [DOOR.x1 + 40, FOOT - 8],
      [DOOR.x1 + 62, FOOT + 40],
      [DOOR.x0 - 62, FOOT + 40],
    ],
    17,
    0.14,
    0.2,
  );
  // Both of its lanterns out.
  for (const [x, col] of [
    [DOOR.x0 - 170, GARDEN.lanterns[0]],
    [DOOR.x1 + 170, GARDEN.lanterns[1]],
  ] as const)
    paperLantern(c, x, 62, 56, col);
  petals(c, 1240, FOOT + 90, 190, 34, 20, 4);
  petals(c, 2420, FOOT + 110, 200, 30, 18, 8);
}

/** Lanterns half made, along a pole: bare ribs, some with their paper on. */
function unfinished(c: Ctx, x0: number, n: number, seed: number) {
  for (let i = 0; i < n; i++) {
    const x = x0 + i * 128 + (hash01(i, seed) - 0.5) * 24,
      r = 34 + hash01(i + 4, seed) * 12;
    paperLantern(
      c,
      x,
      58,
      r,
      hash01(i + 8, seed) < 0.4
        ? GARDEN.paper
        : GARDEN.lanterns[Math.floor(hash01(i, seed + 2) * 5)],
    );
  }
}

function workshop(c: Ctx) {
  paving(c);
  limewash(c, 0, 0, W, FOOT, GARDEN.plaster);
  for (const x of [250, 930, 2670, 3350]) post(c, x, 40);
  beam(c, -10, W + 10, FOOT - 44, 48);
  beam(c, -10, W + 10, 26, 34);
  eaves(c, 170);
  unfinished(c, 1010, 4, 3);
  unfinished(c, 2220, 4, 9);
  for (let i = 0; i < 40; i++) {
    const x = hash01(i, 61) * W;
    if (Math.abs(x - W / 2) > 420)
      tuft(c, x, FOOT + 6 + hash01(i, 62) * 8, 20 + hash01(i, 63) * 14, i);
  }
  petals(c, 1180, FOOT + 100, 230, 40, 22, 14);
}

const scene = (daylight: (c: Ctx) => void, bright: number): NightScene => ({
  w: W,
  h: H,
  daylight,
  moon: () => bright,
});
/** Wick's lantern, on its back in the doorway, burning again. */
const WICKS: Lamp = {
  x: W / 2,
  y: 560,
  reach: 760,
  pool: { x: W / 2, y: 780, rx: 640, ry: 130 },
  power: 1.2,
  halo: 0,
  shine: () => {},
};
const DOORWAY: NightScene<"wick"> = {
  w: W,
  h: H,
  moon: () => 0.94,
  daylight(c, lamps) {
    doorway(c);
    lamps.add("wick", WICKS);
  },
};
const WORKSHOP = scene(workshop, 1.12);

export const doorwayLit = (c: Ctx) => void paintLamplight(c, DOORWAY, "wick");
export const doorwayUnlit = (c: Ctx) => paintMoonlit(c, DOORWAY);
export const workshopWall = (c: Ctx) => paintMoonlit(c, WORKSHOP);
