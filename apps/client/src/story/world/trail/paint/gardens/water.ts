/** The Gardens' still water on the trail: a lily pond set in stones. */
import {
  clamp01,
  css,
  fbm,
  hash01,
  mix,
  pen,
  texture,
  tone,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { GARDEN } from "../../../../comic/scenery/paint/gardens-palette";
import { stoneBlock } from "../../../../comic/scenery/paint/gardens-build";
import { lilies } from "../../../../comic/scenery/paint/gardens-plants";
import type { Stand } from "../stand";

/** Dark still water, the sky's long low ripples in it. */
export function stillWater(x: number, y: number, seed: number): RGB {
  const n = fbm(x / 60, y / 7, seed, 3);
  return tone(
    mix(GARDEN.waterDeep, GARDEN.water, clamp01(n * 1.5)),
    (fbm(x / 22, y / 3, seed + 1, 2) - 0.5) * 0.3,
  );
}

/** An oval of water, its rim ragged, `rx` by `ry`. */
function oval(
  c: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  seed: number,
  step: number,
) {
  texture(c, x - rx, y - ry, rx * 2, ry * 2, step, (px, py) => {
    const d =
      Math.hypot((px - x) / rx, (py - y) / ry) +
      (fbm(px / rx, py / ry, seed, 2) - 0.5) * 0.16;
    if (d > 0.97) return [0, 0, 0, 0];
    const col = stillWater(px, py, seed);
    // In the bank's shade round its far edge.
    const bank = clamp01((d - 0.74) * 5) * (py < y ? 1 : 0.4);
    return [...mix(col, GARDEN.waterDeep, bank * 0.8), 255];
  });
}

/** Stones set round an oval, the far ones first; `near` picks a half. */
function rim(
  c: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  size: number,
  seed: number,
) {
  const n = Math.round((Math.PI * (rx + ry)) / (size * 1.7));
  const stones = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return { sx: x + Math.cos(a) * rx, sy: y + Math.sin(a) * ry, i };
  }).sort((a, b) => a.sy - b.sy);
  for (const { sx, sy, i } of stones) {
    const w = size * (0.8 + hash01(i, seed) * 0.5),
      h = w * 0.42;
    stoneBlock(
      c,
      [
        [sx - w * 0.72, sy - h * 0.5],
        [sx - w * 0.3, sy - h],
        [sx + w * 0.45, sy - h * 0.9],
        [sx + w * 0.8, sy - h * 0.2],
        [sx + w * 0.5, sy + h * 0.5],
        [sx - w * 0.6, sy + h * 0.45],
      ],
      seed + i,
      0.02,
      0.16,
      1.2,
    );
  }
}

/** A lily pond at (x, y), `rx` by `ry`, set in stones. */
export function pond(
  c: Ctx,
  [x, y]: readonly [number, number],
  rx: number,
  ry: number,
  { k, seed }: Pick<Stand, "k" | "seed">,
) {
  oval(c, x, y, rx, ry, seed, 1);
  lilies(c, x + 4 * k, y + 1, rx * 0.7, ry * 0.6, 7, seed, 11 * k);
  rim(c, x, y, rx, ry, 9 * k, seed);
}

export const lilyPond = (c: Ctx, s: Stand) =>
  pond(c, [s.x, s.y - 18 * s.k], 41 * s.k, 14 * s.k, s);

/**
 * Sinks what is on this sheet to its waterline at `y`: what lies under it is
 * gone, small ripples run along it, `half` wide each side of `x`.
 */
export function afloat(c: Ctx, x: number, y: number, half: number) {
  c.save();
  c.globalCompositeOperation = "destination-out";
  c.beginPath();
  c.moveTo(0, y);
  c.quadraticCurveTo(x, y + 9, x * 2, y);
  c.lineTo(x * 2, y + 90);
  c.lineTo(0, y + 90);
  c.fill();
  c.restore();
  for (const [dy, reach, alpha] of [
    [4, 1, 0.75],
    [9, 0.72, 0.45],
    [13, 0.4, 0.3],
  ] as const) {
    c.beginPath();
    c.moveTo(x - half * reach, y + dy - 2);
    c.quadraticCurveTo(x, y + dy + 4, x + half * reach, y + dy - 2);
    c.strokeStyle = css(GARDEN.stoneLit, alpha);
    c.lineWidth = pen(7);
    c.stroke();
  }
}
