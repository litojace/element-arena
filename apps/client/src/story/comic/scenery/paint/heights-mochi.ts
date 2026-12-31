/**
 * Astrabun's mochi (chapter 4, from panel 9): a wooden bowl heaped with it.
 * A picture of its own, set down by whoever carries it.
 */
import { css, ink, mix, type Ctx } from "./brush";
import { form } from "./heights-form";
import { HEIGHTS, type HeightsLight } from "./heights-light";

export const BOWL_BOX = { w: 150, h: 112 } as const;

export const MOCHI_BOX = { w: 60, h: 44 } as const;
/** One of them, to hand to someone. */
export const oneMochi = (c: Ctx, light: HeightsLight) =>
  mochi(c, MOCHI_BOX.w / 2, MOCHI_BOX.h - 6, 26, light);

/** One round of mochi, dusted, resting at (x, y) by its foot. */
export function mochi(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  light: HeightsLight,
) {
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - r, y - r * 0.3);
      p.bezierCurveTo(
        x - r,
        y - r * 1.35,
        x + r,
        y - r * 1.35,
        x + r,
        y - r * 0.3,
      );
      p.bezierCurveTo(
        x + r,
        y + r * 0.12,
        x - r,
        y + r * 0.12,
        x - r,
        y - r * 0.3,
      );
      p.closePath();
    },
    { x: x - r, y: y - r * 1.2, w: r * 2, h: r * 1.35 },
    mix(HEIGHTS.cream, HEIGHTS.marble, 0.15),
    light,
    { grain: 0.2, cell: 1, line: 2, round: 0.7, seed: Math.round(x) },
  );
}

export function mochiBowl(c: Ctx, light: HeightsLight) {
  const x = BOWL_BOX.w / 2,
    rim = 56,
    rx = 66;
  // Its far lip, the heap, then the bowl's own front over the heap's foot.
  c.beginPath();
  c.ellipse(x, rim, rx, 13, 0, 0, Math.PI * 2);
  c.fillStyle = css(HEIGHTS.woodDeep);
  c.fill();
  ink(c, 2, 0.7);
  mochi(c, x - 6, rim - 18, 25, light);
  mochi(c, x - 32, rim + 6, 27, light);
  mochi(c, x + 34, rim + 5, 26, light);
  mochi(c, x + 2, rim + 9, 28, light);
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - rx, rim);
      p.ellipse(x, rim, rx, 13, 0, Math.PI, 0, true);
      p.bezierCurveTo(x + rx, rim + 34, x + 38, rim + 46, x + 26, rim + 48);
      p.lineTo(x - 26, rim + 48);
      p.bezierCurveTo(x - 38, rim + 46, x - rx, rim + 34, x - rx, rim);
      p.closePath();
    },
    { x: x - rx, y: rim, w: rx * 2, h: 50 },
    HEIGHTS.woodLit,
    light,
    { wood: 0, grain: 0.9, cell: 1, line: 2.4, seed: 9 },
  );
}
