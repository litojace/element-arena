/**
 * The bridge to the Nest at night (chapter 4, panel 8): the last stone of
 * the town on the left, its rope bridge, and on the right the Nest's foot,
 * where marble steps float up out of sight. Astrabun pounds there, alone.
 */
import { FRAME } from "../vale-frame";
import { css, ink, pen, type Ctx } from "./brush";
import { duskShade, form, groundShade, nightfall } from "./heights-form";
import { HEIGHTS, lit, type HeightsLight } from "./heights-light";
import { cotton } from "./cloud-sea";
import { type Moon } from "./heights-sky";
import {
  flagPath,
  floatingStone,
  meadow,
  on,
  onTop,
  ropeBridge,
  step,
  type Stone,
} from "./heights-stones";
import { post, puffTree, streetLamp } from "./heights-town";
import { openSky } from "./heights-wide";

const { w: W, h: H } = FRAME;

/** High on the right, over the Nest's foot: what Astrabun looks up at. */
export const NIGHT_MOON: Moon = { x: 2365, y: 226, r: 58, lit: -1 };

export const nightSky = (c: Ctx, light: HeightsLight) =>
  openSky(c, light, NIGHT_MOON);

/** The town's last stone, and the Nest's foot. */
const NEAR: Stone = {
  x: 1322,
  y: 700,
  rx: 520,
  ry: 74,
  depth: 330,
  seed: 131,
  crystals: [{ at: 0.6, down: 0.2, shards: 4, size: 1.5, lean: 0.3 }],
};
const FOOT: Stone = {
  x: 2790,
  y: 690,
  rx: 560,
  ry: 78,
  depth: 330,
  seed: 137,
  crystals: [{ at: 0.35, down: 0.3, shards: 3, size: 1.3, lean: -0.2 }],
};

/**
 * The bridge's head post on the town's side, thick enough to sit on: at the
 * picture's very middle, where whoever sits on it sits at every panel shape.
 */
export const PERCH_POST = { x: W / 2, y: 720, h: 176, w: 56 } as const;

export function nightBridge(c: Ctx, light: HeightsLight) {
  // The way up to the Nest, over the foot's far end.
  for (const [x, y, w] of [
    [3430, 96, 150],
    [3360, 230, 170],
    [3270, 362, 190],
    [3170, 490, 214],
  ])
    step(c, x, y, w, light, { under: y < 420 });
  for (const s of [NEAR, FOOT]) floatingStone(c, s, light);
  flagPath(
    c,
    [on(NEAR, -0.95, 0.3), on(NEAR, 0, 0.35), on(NEAR, 0.9, 0.05)],
    46,
    light,
    41,
  );
  flagPath(
    c,
    [on(FOOT, -0.9, 0.05), on(FOOT, -0.1, 0.3), on(FOOT, 0.74, -0.35)],
    46,
    light,
    43,
  );
  const tree = on(NEAR, -0.62, -0.42),
    lamp = on(NEAR, -0.12, -0.45),
    far = on(FOOT, 0.42, -0.5);
  onTop(c, NEAR, () =>
    duskShade(c, (s) => {
      groundShade(s, ...tree, 60, 110, light);
      groundShade(s, ...lamp, 16, 90, light);
      groundShade(s, PERCH_POST.x, PERCH_POST.y, PERCH_POST.w, 120, light);
    }),
  );
  onTop(c, FOOT, () =>
    duskShade(c, (s) => {
      groundShade(s, ...far, 60, 110, light);
    }),
  );
  puffTree(c, ...tree, 250, 14, light);
  puffTree(c, ...far, 200, 9, light);
  ropeBridge(c, on(NEAR, 0.94, 0), on(FOOT, -0.95, 0), 66, light, 1.9);
  perchPost(c, light);
  for (const s of [NEAR, FOOT])
    meadow(c, s, 260, light, (_x, y) => y > s.y + s.ry * 0.62);
  nightfall(c, W, H, 0.34);
  streetLamp(c, ...lamp, 220, light, 1);
  for (const [x, y, s] of [
    [950, 930, 90],
    [1860, 940, 74],
    [2030, 928, 56],
    [2260, 944, 84],
    [3240, 936, 92],
  ])
    cotton(c, x, y, s, x, light, 0.6);
}

function perchPost(c: Ctx, light: HeightsLight) {
  const { x, y, h, w } = PERCH_POST;
  post(c, x, y, h, w, light);
  // Its sawn top, seen a little from above.
  form(
    c,
    (p) => {
      p.beginPath();
      p.ellipse(x, y - h + 3, w * 0.5, w * 0.15, 0, 0, Math.PI * 2);
    },
    { x: x - w / 2, y: y - h - 8, w, h: 20 },
    HEIGHTS.woodLit,
    light,
    { line: 2, grain: 0.5 },
  );
  // The bridge's rail, tied round it.
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.ellipse(x, y - 74 + i * 10, w * 0.54, 7, 0, 0, Math.PI);
    ink(c, 9, 0.75);
    c.lineWidth = pen(6);
    c.strokeStyle = css(lit(HEIGHTS.rope, 0.1, light));
    c.stroke();
  }
}
