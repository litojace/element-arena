/**
 * Through the Magnet Yard's far gate (chapter 7, before switch three): the
 * two magnets close by, and past them the Conductor Ring's great stair, dark,
 * with the lever that lights it at its foot.
 */
import { FRAME } from "../vale-frame";
import { bloom, mix, type Ctx } from "./brush";
import { puddle, stormShade, underfoot } from "./coilworks-form";
import { layer } from "./coilworks-frame";
import { cinders } from "./coilworks-ground";
import { hazardBand, switchLever } from "./coilworks-machines";
import { COIL } from "./coilworks-palette";
import { bucket, hammer, horseshoe } from "./magnet-yard";
import {
  darkStair,
  pointOf,
  ringWall,
  wallFoot,
  type StairView,
} from "./ring-stair";
import type { ScenerySet } from "./scene-picture";

const { w: W } = FRAME;
/** The same stair as in ring-climb.ts, from further back. */
const VIEW: StairView = { x: W / 2, eye: 1.55, f: 760, from: 11.5 };
const FOOT = pointOf(VIEW)(0, 0, 0)[1];
/** The lever: waiting, its light not yet on. */
const LEVER = { x: 1310, y: FOOT + 40, s: 230 } as const;
/** The gate's magnets, nearer than in magnet-yard.ts. */
const POSTS = { left: 760, right: 2840, foot: 742, h: 660 } as const;

function gate(c: Ctx) {
  ringWall(c, VIEW, 0.74);
  c.save();
  c.beginPath();
  c.rect(0, wallFoot(VIEW), W, 900);
  c.clip();
  cinders(c);
  c.restore();
  hazardBand(c, -10, wallFoot(VIEW) - 12, W + 20, 17);
  darkStair(c, VIEW);
  puddle(c, 2240, 806, 150, COIL.east);
  puddle(c, 1250, 822, 130, COIL.west);
  stormShade(c, (s) => {
    underfoot(s, LEVER.x, LEVER.y + 2, 180);
    for (const x of [POSTS.left, POSTS.right])
      underfoot(s, x, POSTS.foot + 6, 500);
  });
  switchLever(c, LEVER.x, LEVER.y, LEVER.s, false);
  // The one small lamp in the dark: the lever's own.
  bloom(c, LEVER.x, LEVER.y - 60, 170, 130, COIL.east, 0.14);
  const { left, right, foot, h } = POSTS;
  horseshoe(c, left, foot, h, COIL.tram, 1);
  horseshoe(c, right, foot, h, mix(COIL.west, COIL.night, 0.35), -1);
  bucket(c, left + 60, foot - 6, 112, 0.42);
  hammer(c, left + 130, foot - h * 0.62, 0.3);
  hammer(c, right - 130, foot - h * 0.5, -0.34);
  bucket(c, right + 184, foot - h * 0.5, 120, 1.52);
}

export const YARD_GATE_SET = {
  id: "yard-gate",
  pictures: { "yard-gate": layer(gate) },
} satisfies ScenerySet;
