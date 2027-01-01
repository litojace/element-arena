/**
 * Auralynx's stone at the trail's Pillow Port, with the cairn it has balanced.
 * (The comic's, heights-perch, is modeled: scripts/comic-blender/heights_port.)
 */
import { css, ink, type Ctx } from "./brush";
import { duskShade, groundShade } from "./heights-form";
import { HEIGHTS, lit, type HeightsLight } from "./heights-light";

import { floatingStone, meadow, on, onTop, type Stone } from "./heights-stones";

// ── Auralynx's stone ──

export const PERCH_BOX = { w: 480, h: 300 } as const;
const PERCH: Stone = {
  x: PERCH_BOX.w / 2,
  y: 74,
  rx: 182,
  ry: 32,
  depth: 150,
  seed: 58,
  crystals: [{ at: 0.44, down: 0.3, shards: 3, size: 1.1, lean: -0.2 }],
};

/** The stone Auralynx sits on, with the cairn it has balanced. */
export function perch(c: Ctx, light: HeightsLight) {
  floatingStone(c, PERCH, light);
  const [x, y] = on(PERCH, 0.66, -0.1);
  onTop(c, PERCH, () =>
    duskShade(c, (s) => {
      groundShade(s, PERCH.x, PERCH.y + 8, 110, 40, light);
      groundShade(s, x, y, 30, 26, light);
    }),
  );
  meadow(c, PERCH, 120, light, (px) => Math.abs(px - PERCH.x) > 76);
  let foot = y + 2;
  for (const [w, h, lean] of [
    [40, 19, 1],
    [29, 15, -2],
    [19, 12, 1.5],
    [11, 8, 0],
  ]) {
    pebble(c, x + lean, foot - h / 2, w / 2, h / 2, light);
    foot -= h - 2;
  }
}

function pebble(
  c: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  light: HeightsLight,
) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  const g = c.createLinearGradient(
    x + light.side * rx,
    y - ry,
    x - light.side * rx,
    y + ry,
  );
  g.addColorStop(0, css(lit(HEIGHTS.marble, 0.3, light)));
  g.addColorStop(1, css(lit(HEIGHTS.marbleShade, -0.4, light)));
  c.fillStyle = g;
  c.fill();
  ink(c, 1.8, 0.7);
}
