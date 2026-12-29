/**
 * The works floor by its stage (chapter 7, panel 7a): the band's eight
 * chairs in a row, seven with an instrument and one empty and dusted, under
 * the shed's gantry, the Ring's own machines along the walls.
 */
import {
  cabinets,
  capBank,
  crate,
  gasRack,
  spool,
  transformer,
  type Prop,
} from "../../../../world-art/conductor-ring-parts";
import { FRAME, ROAD_TOP } from "../vale-frame";
import { bloom, type Ctx } from "./brush";
import {
  footprint,
  glowAt,
  slab,
  stormShade,
  underfoot,
} from "./coilworks-form";
import { layer } from "./coilworks-frame";
import { machine } from "./coilworks-machines";
import { COIL } from "./coilworks-palette";
import type { ScenerySet } from "./scene-picture";
import { shedFloor, shedWall } from "./coilworks-shed";
import { bandStage } from "./coilworks-stage";

const { h: H } = FRAME;
const STAGE = { x: 1800, y: H * (ROAD_TOP + 0.02), w: 1500 } as const;

function machines(c: Ctx) {
  const things: [Prop, number, number, number][] = [
    [cabinets(0, 0, 4, 3), 70, 600, 1.25],
    [transformer(0, 0, 150, 4), 470, 622, 1.5],
    [capBank(0, 0, 4, 1), 752, 606, 1.3],
    [cabinets(0, 0, 4, 8), 3120, 600, 1.25],
    [transformer(0, 0, 150, 6), 2830, 622, 1.5],
    [gasRack(0, 0, 4), 2660, 610, 1.3],
    [crate(0, 0, 70, 50, 60, true, 1), 3380, 690, 1.5],
    [spool(0, 0, 40, "#4f86ff"), 300, 716, 1.6],
    [spool(0, 0, 40, "#ffc53d"), 3230, 716, 1.6],
  ];
  stormShade(c, (s) => {
    for (const [, x, y, k] of things) underfoot(s, x + 70 * k, y, 150 * k);
  });
  for (const [prop, x, y, k] of things) machine(c, prop, x, y, k);
}

function floor(c: Ctx) {
  shedWall(c);
  shedFloor(c);
  machines(c);
  stormShade(c, (s) => footprint(s, STAGE.x, STAGE.y + 26, STAGE.w * 1.06, 60));
  bandStage(c, STAGE.x, STAGE.y, STAGE.w, true, 0.235);
  bloom(c, STAGE.x, STAGE.y + 60, STAGE.w * 0.5, 70, COIL.glassLit, 0.22);
  // Two caged lamps on the wall, their light down it.
  for (const x of [640, 2960]) {
    slab(c, x - 16, 262, 32, 16, COIL.iron, { line: 2, r: 4 });
    glowAt(c, x, 288, 15, COIL.glassLit);
    bloom(c, x, 420, 150, 190, COIL.glassLit, 0.16);
  }
}

export const COILWORKS_FLOOR_SET = {
  id: "coilworks-floor",
  pictures: { "coilworks-floor": layer(floor, { opaque: true }) },
} satisfies ScenerySet;
