/**
 * Up on a pillow roof of Pillow Port (chapter 4, panel 5): its crown, wide
 * enough to sit on, a neighbour's chimney close by with a nightcap on it,
 * and the dock far down behind. The sky and the sea of cloud are
 * heights-dusk's.
 */
import { FRAME } from "../vale-frame";
import { css, ink, mix, type Ctx } from "./brush";
import { duskShade, form, groundShade } from "./heights-form";
import { HEIGHTS, type HeightsLight } from "./heights-light";
import { cotton } from "./cloud-sea";

import {
  flagPath,
  floatingStone,
  meadow,
  on,
  onTop,
  type Stone,
} from "./heights-stones";
import {
  dock,
  house,
  houseShade,
  nightcap,
  pillowRoof,
  puffTree,
  roofLine,
  type House,
} from "./heights-town";

const { w: W } = FRAME;

/** The roof itself: only its crown shows. */
const ROOF: House = {
  x: W * 0.5,
  y: 1790,
  s: 830,
  roof: "sky",
  pattern: "stripes",
  seed: 31,
};
const NEIGHBOUR: House = {
  x: W * 0.655,
  y: 1490,
  s: 520,
  roof: "butter",
  pattern: "dots",
  seed: 32,
};

/** The street, a storey and more down. */
const STREET: Stone = {
  x: W * 0.262,
  y: 806,
  rx: 330,
  ry: 40,
  depth: 150,
  seed: 91,
  crystals: [{ at: 0.6, down: 0.25, shards: 3, size: 1.1, lean: 0.2 }],
};
const BELOW: House = {
  x: W * 0.246,
  y: 796,
  s: 150,
  roof: "rose",
  pattern: "quilt",
  chimney: "bare",
  seed: 33,
};

/** A street of the town across the gap. */
const ACROSS: Stone = {
  x: W * 0.737,
  y: 640,
  rx: 210,
  ry: 24,
  depth: 110,
  seed: 95,
};
const HOMES: readonly House[] = [
  {
    x: W * 0.717,
    y: 636,
    s: 84,
    roof: "mint",
    pattern: "dots",
    seed: 35,
    far: 0.2,
  },
  {
    x: W * 0.762,
    y: 640,
    s: 92,
    roof: "lilac",
    pattern: "stripes",
    chimney: "bare",
    seed: 36,
    far: 0.2,
  },
];

export function roofTops(c: Ctx, light: HeightsLight) {
  street(c, ACROSS, HOMES, light, 0.2);
  street(c, STREET, [BELOW], light, 0);
  dock(c, on(STREET, 0.9, 0.2), [1396, 842], 60, light);
  for (const [x, y, s] of [
    [1330, 940, 60],
    [1180, 926, 44],
    [760, 950, 90],
  ])
    cotton(c, x, y, s, x, light, 0.6);
  pillowRoof(c, ROOF, light);
  pillowRoof(c, NEIGHBOUR, light);
  const chimney = { x: NEIGHBOUR.x - 30, foot: 872, w: 104 };
  // The sun is low: its shade falls long over the roof, away from it.
  c.save();
  roofLine(c, NEIGHBOUR);
  c.clip();
  duskShade(c, (s) =>
    groundShade(s, chimney.x, chimney.foot, chimney.w, 190, light),
  );
  c.restore();
  chimneyStack(c, chimney.x, chimney.foot, chimney.w, 230, light);
}

function street(
  c: Ctx,
  stone: Stone,
  homes: readonly House[],
  light: HeightsLight,
  far: number,
) {
  floatingStone(c, stone, light);
  flagPath(
    c,
    [on(stone, -0.9, 0.4), on(stone, 0, 0.5), on(stone, 0.92, 0.2)],
    stone.ry * 0.5,
    light,
    6,
  );
  onTop(c, stone, () =>
    duskShade(c, (s) => homes.forEach((h) => houseShade(s, h, light))),
  );
  const [tx, ty] = on(stone, 0.42, -0.2);
  onTop(c, stone, () =>
    duskShade(c, (s) => groundShade(s, tx, ty, 34, 60, light)),
  );
  puffTree(c, tx, ty, stone.rx * 0.4, 8, light, far);
  homes.forEach((h) => house(c, h, light));
  meadow(c, stone, 160, light, (_x, y) => y > stone.y + stone.ry * 0.5);
}

/** Where the plaster has come off, the stones under it, no two alike. */
function bareStones(c: Ctx, x: number, foot: number, w: number, h: number) {
  for (const [u, v, a, b, turn] of [
    [-0.3, 0.12, 0.17, 0.1, 0.1],
    [0.02, 0.07, 0.13, 0.09, -0.15],
    [-0.16, 0.27, 0.13, 0.085, -0.08],
    [0.24, 0.13, 0.1, 0.08, 0.2],
    [0.33, 0.56, 0.12, 0.08, -0.1],
    [0.18, 0.66, 0.1, 0.075, 0.12],
  ]) {
    c.beginPath();
    c.ellipse(x + u * w, foot - v * h, a * w, b * w, turn, 0, Math.PI * 2);
    c.fillStyle = css(mix(HEIGHTS.rockLit, HEIGHTS.rockBand, a * 4));
    c.fill();
    ink(c, 1.8, 0.45);
  }
}

/** A round chimney of plaster over stone, a nightcap pulled over its pot. */
function chimneyStack(
  c: Ctx,
  x: number,
  foot: number,
  w: number,
  h: number,
  light: HeightsLight,
) {
  const top = foot - h;
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - w * 0.5, top);
      p.quadraticCurveTo(x - w * 0.52, foot - h * 0.4, x - w * 0.6, foot);
      p.quadraticCurveTo(x, foot + w * 0.16, x + w * 0.6, foot);
      p.quadraticCurveTo(x + w * 0.52, foot - h * 0.4, x + w * 0.5, top);
      p.closePath();
    },
    { x: x - w * 0.62, y: top, w: w * 1.24, h: h + w * 0.16 },
    HEIGHTS.plaster,
    light,
    {
      line: 2.6,
      seed: 5,
      grain: 0.4,
      pattern: (p) => {
        // The cap's shade under it.
        const g = p.createLinearGradient(0, top, 0, top + h * 0.45);
        g.addColorStop(0, css(HEIGHTS.plumDeep, 0.55));
        g.addColorStop(1, css(HEIGHTS.plumDeep, 0));
        p.fillStyle = g;
        p.fillRect(x - w, top, w * 2, h);
        bareStones(p, x, foot, w, h);
      },
    },
  );
  form(
    c,
    (p) => {
      p.beginPath();
      p.roundRect(x - w * 0.64, top - w * 0.1, w * 1.28, w * 0.26, w * 0.1);
    },
    { x: x - w * 0.64, y: top - w * 0.1, w: w * 1.28, h: w * 0.26 },
    mix(HEIGHTS.rockLit, HEIGHTS.plaster, 0.3),
    light,
    { line: 2.4 },
  );
  nightcap(c, x, top - w * 0.06, w * 1.22, light);
}
