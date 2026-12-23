/**
 * The Sheep Field up close (chapter 4, panel 6): the flock asleep behind its
 * fence, a shepherd's crook planted in the turf for whoever leans on it, and
 * a path that runs off to where a dream has come down on it. The sky and the
 * sea of cloud are heights-sky's; the dream and the pond that isn't there
 * are pictures of their own.
 */
import { FRAME } from "../vale-frame";
import { css, ink, pen, type Ctx } from "./brush";
import { fence, sheepCloud } from "./heights-field";
import { duskShade, groundShade } from "./heights-form";
import { HEIGHTS, lit, type HeightsLight } from "./heights-light";
import { cotton } from "./cloud-sea";

import {
  flagPath,
  floatingStone,
  meadow,
  on,
  onTop,
  type Stone,
} from "./heights-stones";
import { puffTree } from "./heights-town";

const { w: W } = FRAME;

const FIELD: Stone = {
  x: W * 0.505,
  y: 748,
  rx: 1210,
  ry: 112,
  depth: 300,
  seed: 127,
  crystals: [
    { at: 0.24, down: 0.1, shards: 3, size: 1.4, lean: -0.25 },
    { at: 0.68, down: 0.06, shards: 5, size: 1.25, lean: 0.12 },
  ],
};
/** Each asleep in its own spot: across, back to front, how long, facing. */
const FLOCK: readonly [number, number, number, -1 | 1][] = [
  [0.7, -0.52, 168, -1],
  [-0.13, -0.58, 176, 1],
  [-0.75, -0.2, 214, 1],
  [0.83, 0.16, 236, -1],
  [-0.54, 0.44, 256, 1],
];
const TREES: readonly [number, number, number, number][] = [
  [-0.5, -0.62, 300, 5],
  [0.9, -0.4, 250, 9],
];
/** Where the crook stands, and how tall and how far over it is. */
const CROOK = { u: -0.312, v: 0.24, h: 236, lean: -34 };

export function pasture(c: Ctx, light: HeightsLight) {
  floatingStone(c, FIELD, light);
  const rim = Array.from({ length: 21 }, (_, i) => {
    const a = Math.PI * (1.04 + (i / 20) * 0.92);
    return [Math.cos(a) * 0.91, Math.sin(a) * 0.88] as const;
  });
  fence(c, FIELD, rim, 74, light);
  // Up from the front of the field, and away under the dream.
  flagPath(
    c,
    [
      on(FIELD, 0.02, 0.92),
      on(FIELD, 0.2, 0.62),
      on(FIELD, 0.36, 0.34),
      on(FIELD, 0.42, 0.02),
      on(FIELD, 0.4, -0.34),
    ],
    58,
    light,
    17,
  );
  const [cx, cy] = on(FIELD, CROOK.u, CROOK.v);
  onTop(c, FIELD, () =>
    duskShade(c, (s) => {
      for (const [u, v, size] of TREES)
        groundShade(s, ...on(FIELD, u, v), size * 0.3, 110, light);
      for (const [u, v, size] of FLOCK)
        groundShade(s, ...on(FIELD, u, v), size, 70, light);
      groundShade(s, cx, cy, 12, 90, light);
    }),
  );
  meadow(
    c,
    FIELD,
    520,
    light,
    (x, y) =>
      Math.abs(x - on(FIELD, 0.34, 0)[0]) > 170 || y < on(FIELD, 0, -0.4)[1],
  );
  for (const [u, v, size, seed] of TREES)
    puffTree(c, ...on(FIELD, u, v), size, seed, light);
  FLOCK.forEach(([u, v, size, dir], i) =>
    sheepCloud(c, ...on(FIELD, u, v), size, 160 + i, light, dir),
  );
  crook(c, cx, cy, CROOK.h, CROOK.lean, light);
  for (const [x, y, s] of [
    [760, 946, 70],
    [1410, 958, 58],
    [2310, 962, 74],
    [2900, 934, 82],
  ])
    cotton(c, x, y, s, x, light, 0.8);
}

/** A shepherd's crook stood in the turf at (x, y), its top `lean` across. */
export function crook(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  lean: number,
  light: HeightsLight,
) {
  const r = h * 0.12;
  const [tx, ty] = [x + lean, y - h + r];
  const line = () => {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(tx, ty);
    // Round over the top to the left, its end turned up.
    c.bezierCurveTo(
      tx - r * 0.2,
      ty - r * 1.5,
      tx - r * 2.1,
      ty - r * 1.4,
      tx - r * 2.1,
      ty - r * 0.1,
    );
    c.quadraticCurveTo(tx - r * 2.1, ty + r * 0.55, tx - r * 1.5, ty + r * 0.5);
  };
  c.lineCap = "round";
  c.lineJoin = "round";
  line();
  ink(c, 13.5, 0.8);
  line();
  c.lineWidth = pen(10);
  c.strokeStyle = css(lit(HEIGHTS.woodLit, -0.1, light));
  c.stroke();
  // Its lit side.
  c.save();
  c.translate(light.side * 1.6, -0.6);
  line();
  c.lineWidth = pen(3);
  c.strokeStyle = css(lit(HEIGHTS.woodLit, 1, light), 0.8);
  c.stroke();
  c.restore();
}

export const POND_BOX = { w: 420, h: 96 } as const;

/**
 * A pond that isn't there: rings on nothing, round whoever floats on it, and
 * two lily pads that are as sure of the water as they are.
 */
export function dreamtPond(c: Ctx, light: HeightsLight) {
  const x = POND_BOX.w / 2,
    y = POND_BOX.h * 0.54;
  const oval = (r: number) => {
    c.beginPath();
    c.ellipse(x, y, r, r * 0.19, 0, 0, Math.PI * 2);
  };
  const water = c.createRadialGradient(x, y, 0, x, y, 200);
  const blue = HEIGHTS.cloth.sky;
  water.addColorStop(0, css(blue, 0.62));
  water.addColorStop(0.6, css(blue, 0.34));
  water.addColorStop(1, css(blue, 0));
  c.save();
  c.translate(0, y * 0.81);
  c.scale(1, 0.19);
  c.beginPath();
  c.arc(x, y, 200, 0, Math.PI * 2);
  c.fillStyle = water;
  c.fill();
  c.restore();
  [
    [92, 0.85],
    [134, 0.6],
    [178, 0.32],
  ].forEach(([r, a]) => {
    oval(r);
    c.lineWidth = pen(3);
    c.strokeStyle = css(lit(HEIGHTS.cream, 0.4, light), a);
    c.stroke();
  });
  for (const [px, py, r, turn] of [
    [70, 58, 30, 0.5],
    [338, 38, 24, 2.4],
  ]) {
    c.beginPath();
    c.moveTo(px, py);
    c.ellipse(px, py, r, r * 0.34, 0, turn, turn + Math.PI * 1.86);
    c.closePath();
    c.fillStyle = css(lit(HEIGHTS.cloth.mint, light.side < 0 ? 0 : 0.3, light));
    c.fill();
    ink(c, 1.8, 0.55);
  }
}
