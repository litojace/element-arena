/** Mystowl's cup of tea (chapter 4, panel 15), on its saucer. */
import { bloom, css, ink, mix, pen, type Ctx } from "./brush";
import { form } from "./heights-form";
import { HEIGHTS, type HeightsLight } from "./heights-light";

export const TEA_BOX = { w: 60, h: 52 } as const;
const CUP = { x: 28, top: 16, foot: 42, half: 18 } as const;

export function cupOfTea(c: Ctx, light: HeightsLight) {
  const { x, top, foot, half } = CUP;
  const china = mix(HEIGHTS.cream, HEIGHTS.marble, 0.2);
  const look = { grain: 0.1, line: 2 };
  form(
    c,
    (p) => {
      p.beginPath();
      p.ellipse(x, foot + 2, 25, 5, 0, 0, Math.PI * 2);
    },
    { x: x - 25, y: foot - 3, w: 50, h: 10 },
    china,
    light,
    look,
  );
  // Its handle, behind the bowl.
  c.beginPath();
  c.ellipse(x + half + 2, top + 10, 7, 7, 0, 0, Math.PI * 2);
  ink(c, 7, 0.7);
  c.strokeStyle = css(china);
  c.lineWidth = pen(3.5);
  c.stroke();
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - half, top);
      p.bezierCurveTo(x - half, top + 18, x - 9, foot, x, foot);
      p.bezierCurveTo(x + 9, foot, x + half, top + 18, x + half, top);
      p.closePath();
    },
    { x: x - half, y: top, w: half * 2, h: foot - top },
    china,
    light,
    look,
  );
  c.beginPath();
  c.ellipse(x, top, half, 4.6, 0, 0, Math.PI * 2);
  c.fillStyle = css(mix(HEIGHTS.gold, HEIGHTS.wood, 0.45));
  c.fill();
  ink(c, 2, 0.7);
  bloom(c, x - 6, top, 6, 1.6, HEIGHTS.cream, 0.5);
}
