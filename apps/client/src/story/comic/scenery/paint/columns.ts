/**
 * The Old Columns (chapter 1, panel 7; the trail's stage 3): what is left
 * of a colonnade on the way east, some whole, most snapped off, their drums
 * lying in the woolly grass, a paved way worn through the middle. One
 * picture, `columns-mid`, under the Vale's own sky and mesas (vale.ts).
 *
 * The middle stays low: Pangrove fills the panel there, and the camera
 * looks up to its sprout.
 */
import { FRAME, HORIZON } from "../vale-frame";
import { clamp01, fbm, grain, mix, rng, tone, type Ctx } from "./brush";
import { VALE } from "./palette";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { column, fallenDrum, masonryAt } from "./stonework";
import { hillRow, hillsOf, plain, tufts, verge } from "./vale-ground";
import { bush, pebble, pineTree, rock } from "./vale-props";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

/** The paved way: flagstones laid flat, getting nearer toward the foot. */
function paving(c: Ctx) {
  const y0 = HY + 200,
    y1 = H + 12;
  // Its edges: worn, half under the grass.
  const side = (y: number, dir: -1 | 1) => {
    const near = (y - y0) / (y1 - y0);
    return (
      W * 0.5 +
      dir * (W * 0.15 + near * W * 0.13) +
      (fbm(y / 22, dir, 5, 3) - 0.5) * 120
    );
  };
  c.beginPath();
  for (let y = y0; y <= y1; y += 6) c.lineTo(side(y, -1), y);
  for (let y = y1; y >= y0; y -= 6) c.lineTo(side(y, 1), y);
  c.closePath();
  grain(c, { x: 0, y: y0, w: W, h: y1 - y0 }, 2, (x, y) => {
    // Flat ground seen low: rows shorten with distance, the joints meet at
    // the horizon.
    const depth = 90 / (y - HY + 12);
    const gx = ((x - W / 2) * depth) / 0.42,
      gz = depth * 900;
    let col = masonryAt(gx, gz, {
      course: 52,
      block: 74,
      seed: 14,
      base: VALE.stone,
      moss: 0.55,
    });
    col = tone(col, -0.1);
    const worn = fbm(x / 150, y / 34, 9, 3);
    // Grown over in patches, and more toward its far end.
    const grass = clamp01((worn - 0.55) * 7 + 1.6 - (y - y0) / 26);
    return [...mix(col, VALE.grass, grass * 0.85), 255];
  });
}

function mid(c: Ctx) {
  hillRow(c, HY + 60, hillsOf(7, 14, 60), H, 14, 0.36, 7);
  // Where no column would leave only a tip of one showing.
  for (const [i, k] of [0.09, 0.262, 0.434, 0.552, 0.672, 0.85, 0.93].entries())
    pineTree(c, W * k, HY + 44, 50 + (i % 3) * 18, 70 + i, 0.4);
  // The far row of the colonnade, pale with distance.
  for (const [k, h, broken] of [
    // Each clear of the near columns, which would leave a sliver of it.
    [0.35, 205, false],
    [0.392, 150, true],
    [0.608, 130, true],
    [0.65, 205, false],
    [0.747, 205, false],
  ] as const)
    column(c, {
      x: W * k,
      y: HY + 128,
      h,
      r: 17,
      seed: Math.round(k * 100),
      broken,
      far: 0.3,
    });
  hillRow(c, HY + 142, hillsOf(5, 19, 26), H, 19, 0.12, 10);
  plain(c, HY + 150, true);
  paving(c);
  tufts(c, HY + 150, H * 0.74, 700, 33, 16, 0.08);
  for (const [k, y, s, seed] of [
    [0.41, HY + 176, 16, 51],
    [0.585, HY + 184, 18, 52],
    [0.87, HY + 210, 34, 53],
  ] as const)
    bush(c, W * k, y, s, seed, 0.06);
  // Pebbles lie on the ground, so what stands on it covers them.
  const r = rng(71);
  for (let i = 0; i < 70; i++)
    pebble(
      c,
      W * (0.2 + r() * 0.6),
      H * (0.8 + r() * 0.18),
      3 + r() * 5,
      900 + i,
    );
  // The near colonnade, both sides of the way, tall past the frame's top.
  column(c, { x: W * 0.205, y: H * 0.82, h: 654, r: 64, seed: 3 });
  column(c, {
    x: W * 0.31,
    y: H * 0.8,
    h: 330,
    r: 52,
    seed: 4,
    broken: true,
  });
  column(c, {
    x: W * 0.7,
    y: H * 0.81,
    h: 560,
    r: 54,
    seed: 5,
  });
  column(c, {
    x: W * 0.8,
    y: H * 0.82,
    h: 280,
    r: 64,
    seed: 6,
    broken: true,
  });
  // Their feet are behind the cast's, who stand from 0.83 of the height down.
  fallenDrum(c, W * 0.252, H * 0.815, 120, 42, 8);
  fallenDrum(c, W * 0.63, H * 0.805, 170, 46, 7);
  rock(c, W * 0.265, H * 0.885, 26, 61);
  rock(c, W * 0.745, H * 0.9, 30, 62);
  tufts(c, H * 0.9, H + 12, 900, 35, 34);
  verge(c);
}

export const COLUMNS_SET = {
  id: "columns",
  pictures: {
    "columns-mid": { w: W, h: H, scale: DEN_SCALE, paint: mid },
  },
} satisfies ScenerySet;
