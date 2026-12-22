/**
 * The way up the Conductor Ring (chapter 7, after switch three): the great
 * stair from the lower deck, dark, and each flight's light as it comes on
 * from the foot up (ring-stair.ts).
 */
import { FRAME } from "../vale-frame";
import { mix, type Ctx } from "./brush";
import { stormShade, underfoot } from "./coilworks-form";
import { layer } from "./coilworks-frame";
import { slabFloor } from "./coilworks-ground";
import { hazardBand, switchLever } from "./coilworks-machines";
import { COIL } from "./coilworks-palette";
import {
  darkStair,
  flightLight,
  pointOf,
  ringWall,
  wallFoot,
  type StairLight,
  type StairView,
} from "./ring-stair";
import type { ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const VIEW: StairView = { x: W / 2, eye: 1.55, f: 760, from: 6.2 };
const FOOT = pointOf(VIEW)(0, 0, 0)[1];
const WALL = wallFoot(VIEW);

/** The lower deck, the thrown lever, the stair with its lights still out. */
function climb(c: Ctx) {
  ringWall(c, VIEW, 0.86);
  slabFloor(c, {
    top: WALL,
    rows: [WALL + 24, FOOT + 34, FOOT + 84, FOOT + 146, H],
    col: mix(COIL.steel, COIL.night, 0.18),
    lit: COIL.steelLit,
    pitch: 190,
    widen: 360,
    grain: [160, 5],
    riveted: true,
  });
  hazardBand(c, -10, WALL - 14, W + 20, 20);
  darkStair(c, VIEW);
  stormShade(c, (s) => underfoot(s, 1090, FOOT + 52, 170));
  switchLever(c, 1090, FOOT + 50, 220, true);
}

const flights = (by: StairLight) => (i: number) =>
  layer((c) => flightLight(c, VIEW, i, by));
const lamps = flights("lamps"),
  edges = flights("edges");

export const RING_CLIMB_SET = {
  id: "ring-climb",
  pictures: {
    "ring-climb": layer(climb),
    "ring-climb-lit-1": lamps(0),
    "ring-climb-lit-2": lamps(1),
    "ring-climb-lit-3": lamps(2),
    "ring-climb-lit-4": lamps(3),
    "ring-climb-edge-1": edges(0),
    "ring-climb-edge-2": edges(1),
    "ring-climb-edge-3": edges(2),
    "ring-climb-edge-4": edges(3),
  },
} satisfies ScenerySet;
