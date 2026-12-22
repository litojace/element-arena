/**
 * Astrabun's mortar (chapter 4): hewn from one round of trunk, waisted, two
 * grips cut in its foot, a round of mochi heaped in its hollow.
 */
import { blob, css, ink, mix, pen, type Ctx } from "./brush";
import { duskShade, form, groundShade } from "./heights-form";
import { HEIGHTS, type HeightsLight } from "./heights-light";

/** Wider than it stands, for its shade on the ground, away from the light. */
export const MORTAR_BOX = { w: 300, h: 216 } as const;

export function mortar(c: Ctx, light: HeightsLight) {
  const x = MORTAR_BOX.w / 2,
    top = 66,
    foot = 200;
  const R = 92,
    ry = 25;
  duskShade(c, (s) => groundShade(s, x, foot - 6, 150, 46, light));
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - R, top);
      p.bezierCurveTo(x - R, top + 50, x - 62, top + 58, x - 62, top + 78);
      p.bezierCurveTo(x - 62, top + 100, x - 82, top + 104, x - 82, foot - 12);
      p.quadraticCurveTo(x, foot + 14, x + 82, foot - 12);
      p.bezierCurveTo(x + 82, top + 104, x + 62, top + 100, x + 62, top + 78);
      p.bezierCurveTo(x + 62, top + 58, x + R, top + 50, x + R, top);
      p.closePath();
    },
    { x: x - R, y: top, w: R * 2, h: foot - top + 6 },
    HEIGHTS.wood,
    light,
    { wood: "upright", grain: 0.9, line: 2.6, lineAlpha: 1, seed: 21 },
  );
  // A band of rope at its waist.
  for (const dy of [-5, 5]) {
    c.beginPath();
    c.ellipse(x, top + 74 + dy, 62, 11, 0, 0.06, Math.PI - 0.06);
    ink(c, 10, 0.8);
    c.lineWidth = pen(6.1);
    c.strokeStyle = css(HEIGHTS.rope);
    c.stroke();
  }
  // Its rim, sawn across the grain, and the hollow.
  form(
    c,
    (p) => {
      p.beginPath();
      p.ellipse(x, top, R, ry, 0, 0, Math.PI * 2);
    },
    { x: x - R, y: top - ry, w: R * 2, h: ry * 2 },
    HEIGHTS.woodLit,
    light,
    { wood: 0, grain: 0.6, line: 2.6, lineAlpha: 1, seed: 22 },
  );
  c.beginPath();
  c.ellipse(x, top + 1, R * 0.78, ry * 0.72, 0, 0, Math.PI * 2);
  c.fillStyle = css(HEIGHTS.woodDeep);
  c.fill();
  ink(c, 2, 0.8);
  // The mochi: one soft, heavy heap, a fold where the mallet came down.
  const heap = (p: Ctx) => {
    p.beginPath();
    p.moveTo(x - 66, top + 4);
    p.bezierCurveTo(x - 68, top - 30, x - 36, top - 48, x - 6, top - 42);
    p.bezierCurveTo(x + 24, top - 52, x + 68, top - 30, x + 66, top + 4);
    p.quadraticCurveTo(x, top + 24, x - 66, top + 4);
    p.closePath();
  };
  form(
    c,
    heap,
    { x: x - 68, y: top - 52, w: 136, h: 70 },
    HEIGHTS.cream,
    light,
    {
      grain: 0.12,
      line: 2.4,
      lineAlpha: 1,
      round: 0.8,
    },
  );
  c.beginPath();
  c.moveTo(x - 22, top - 32);
  c.quadraticCurveTo(x - 2, top - 18, x + 24, top - 34);
  ink(c, 2.2, 0.45);
  blob(
    c,
    x + light.side * 34,
    top - 30,
    20,
    9,
    mix(HEIGHTS.cream, [255, 255, 255], 0.7),
    0.8,
  );
}
