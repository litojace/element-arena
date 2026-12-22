// Tidelotl's tail in two pieces that bend where they meet, each growing
// along +x: a speckled stalk, and the leaf of a fin it ends in, clear as
// water with coral veins and a coral edge.
import {
  blob,
  dot,
  inside,
  line,
  linear,
  through,
  wash,
  type Ctx,
} from "../kit/brush";
import { alpha, lerp, seeded, tone } from "../kit/color";
import type { Pt } from "../kit/view";
import type { Materials } from "./palette";

export const STALK = 56,
  LEAF = 92;
/** Where its root melts into the body. */
export const STALK_ROOT = { x: -21, y: 0, r: 25 };
export const STALK_BOX: [number, number, number, number] = [-26, -40, 80, 40];
export const LEAF_BOX: [number, number, number, number] = [-30, -56, 116, 56];

export function paintStalk(ctx: Ctx, m: Materials) {
  // A low fin runs along its back and belly into the leaf.
  const fin = blob([
    { x: -14, y: -17 },
    { x: 14, y: -26 },
    { x: 40, y: -21 },
    { x: 64, y: -8 },
    { x: 64, y: 7 },
    { x: 40, y: 17 },
    { x: 14, y: 22 },
    { x: -14, y: 16 },
  ]);
  ctx.fillStyle = linear(ctx, { x: -14, y: 0 }, { x: 62, y: 0 }, [
    [0, tone(m.skin, 0.5, 0.95)],
    [1, alpha(m.fin, 0.8)],
  ]);
  ctx.fill(fin);
  line(ctx, fin, tone(m.coral, 0.55, 0.9), 1.6);
  const flesh = blob([
    { x: -20, y: -21 },
    { x: 4, y: -20 },
    { x: 34, y: -13 },
    { x: 66, y: -4.5 },
    { x: 72, y: 0 },
    { x: 66, y: 4.5 },
    { x: 34, y: 13 },
    { x: 4, y: 20 },
    { x: -20, y: 21 },
  ]);
  ctx.fillStyle = linear(ctx, { x: 0, y: -20 }, { x: 4, y: 20 }, [
    [0, tone(m.skin, 0.86)],
    [0.35, tone(m.skin, 0.62)],
    [0.75, tone(m.skin, 0.34)],
    [1, tone(m.skin, 0.2)],
  ]);
  ctx.fill(flesh);
  inside(ctx, flesh, () => {
    const rand = seeded(9);
    for (let i = 0; i < 15; i++) {
      const x = -18 + (i / 15) * 76,
        r = (0.8 + rand() * 1.7) * (1 - x / 130);
      dot(
        ctx,
        x,
        lerp(-17, 8, rand()) * (1 - x / 90),
        r * 1.35,
        r,
        alpha(m.speck, 0.55),
        rand() * 2,
      );
    }
    line(
      ctx,
      through([
        { x: -18, y: -13 },
        { x: 16, y: -11.5 },
        { x: 52, y: -4.5 },
      ]),
      alpha(m.gleam, 0.6),
      2.6,
    );
    line(
      ctx,
      through([
        { x: -18, y: 17 },
        { x: 14, y: 15 },
        { x: 56, y: 5 },
      ]),
      alpha(m.ripple, 0.35),
      2.2,
    );
  });
  line(ctx, flesh, tone(m.skin, 0.06, 0.8), 1.1);
}

export function paintLeaf(ctx: Ctx, m: Materials) {
  const top: Pt[] = [
      { x: -14, y: -9 },
      { x: 10, y: -26 },
      { x: 40, y: -40 },
      { x: 68, y: -31 },
      { x: 88, y: -10 },
      { x: 104, y: 9 },
    ],
    low: Pt[] = [
      { x: 80, y: 20 },
      { x: 52, y: 29 },
      { x: 22, y: 25 },
      { x: -4, y: 14 },
      { x: -18, y: 4 },
    ],
    leaf = blob([...top, ...low]);
  ctx.fillStyle = linear(ctx, { x: -10, y: -30 }, { x: 84, y: 26 }, [
    [0, tone(m.skin, 0.68, 0.94)],
    [0.45, alpha(m.fin, 0.86)],
    [1, tone(m.coral, 0.78, 0.86)],
  ]);
  ctx.fill(leaf);
  const rib = [
    { x: -20, y: 0 },
    { x: 18, y: -3 },
    { x: 54, y: -3 },
    { x: 99, y: 7 },
  ];
  inside(ctx, leaf, () => {
    wash(ctx, 44, -22, 36, 14, alpha(m.gleam, 0.42), alpha(m.gleam, 0), 0.1);
    wash(ctx, 40, 18, 40, 10, alpha(m.ripple, 0.4), alpha(m.ripple, 0), -0.06);
    // Veins sweep from the rib out to the edge.
    for (let i = 0; i < 11; i++) {
      const t = i / 10,
        x = lerp(-8, 74, t);
      for (const side of [-1, 1]) {
        const vein = through([
          { x, y: -2 + t * 3 },
          { x: x + 13, y: side * 15 },
          { x: x + 30, y: side * (side < 0 ? 44 : 32) },
        ]);
        line(ctx, vein, tone(m.coral, 0.6, 0.55), 1.5);
        line(ctx, vein, alpha(m.gleam, 0.35), 0.6);
      }
    }
    line(ctx, leaf, tone(m.coral, 0.7, 0.45), 8);
  });
  line(ctx, leaf, tone(m.coral, 0.45), 2.6);
  line(
    ctx,
    through(top.slice(1, 5).map((p) => ({ x: p.x, y: p.y + 0.4 }))),
    tone(m.coral, 0.95, 0.7),
    1,
  );
  line(ctx, through(rib), tone(m.coral, 0.36), 4.6);
  line(
    ctx,
    through(rib.map((p) => ({ x: p.x, y: p.y - 1 }))),
    tone(m.coral, 0.85, 0.9),
    1.6,
  );
}
