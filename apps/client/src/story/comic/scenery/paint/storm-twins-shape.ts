/**
 * The Storm Twins' shape, for the card that says what comes next (chapter
 * 6's last page): the game's own 2.0 drawing of the two umbrellas in the gold
 * of a storm's edge, their faces only just there, and the ribbon of charge
 * that holds them together, tied to the wires at their hems.
 */
import { TWINS_SCALE, type TwinIndex } from "../../../../boss-vector-twins";
import { drawKeeper } from "../../../stickers/paint/keeper-figure";
import { FLOOR, hemEnd } from "../../cast/storm-twins-pose";
import { css, hex, mix, type Ctx } from "./brush";
import type { ScenerySet } from "./scene-picture";

/** Their roster gold (#ffd65b) seen through cloud, and the dark under it. */
const EDGE = hex("#c08f2c");
const CLOUD = hex("#43306a");
/** How much of the drawing the cloud hides. */
const HIDES = 0.84;

const SIZE = { w: 900, h: 560 } as const;
/** Fizz and Crackle: where each floats, turned a little to the other. */
const TWINS = [
  { id: "fizz", x: 222, facing: 0.6 },
  { id: "crackle", x: 690, facing: -0.6 },
] as const;
/** Under their crooks, and their size over the rig's. */
const AT = { y: 540, scale: 3.4 };

/** Where the wire that holds one end of the ribbon ends. */
function hem(twin: TwinIndex) {
  const { x, facing } = TWINS[twin];
  const end = hemEnd(twin, 0, { yaw: (facing * Math.PI) / 4, reduced: true });
  const k = AT.scale / TWINS_SCALE;
  return { x: x + end.x * k, y: AT.y + (end.y - FLOOR) * k };
}

/** The ribbon: from one to the other in a slow S, twisting thin at its middle. */
function ribbon(c: Ctx) {
  const from = hem(0),
    to = hem(1);
  const steps = 60;
  const at = (t: number) => ({
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t + Math.sin(t * Math.PI * 2) * 26,
    // Gathered at each wire.
    half:
      (5 + 11 * Math.abs(Math.cos(t * Math.PI * 2))) *
      Math.min(1, 0.35 + 6 * Math.min(t, 1 - t)),
  });
  c.beginPath();
  for (let i = 0; i <= steps; i++) {
    const p = at(i / steps);
    c.lineTo(p.x, p.y - p.half);
  }
  for (let i = steps; i >= 0; i--) {
    const p = at(i / steps);
    c.lineTo(p.x, p.y + p.half);
  }
  c.closePath();
  c.fillStyle = css(mix(EDGE, hex("#ffffff"), 0.25));
  c.fill();
}

export const STORM_TWINS_SHAPE_SET: ScenerySet = {
  id: "storm-twins-shape",
  pictures: {
    "storm-twins-shape": {
      ...SIZE,
      paint(c) {
        ribbon(c);
        for (const { id, x, facing } of TWINS)
          drawKeeper(c, { id, pose: {}, facing }, { ...AT, x });
        c.globalCompositeOperation = "source-atop";
        c.globalAlpha = HIDES;
        const cloud = c.createLinearGradient(0, 40, 0, SIZE.h);
        cloud.addColorStop(0, css(EDGE));
        cloud.addColorStop(1, css(CLOUD));
        c.fillStyle = cloud;
        c.fillRect(0, 0, SIZE.w, SIZE.h);
      },
    },
  },
};
