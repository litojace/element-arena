/**
 * Dew's hand bell (chapter 4, at the port's edge).
 */
import { blob, css, ink, type Ctx } from "./brush";
import { form } from "./heights-form";
import { HEIGHTS, type HeightsLight } from "./heights-light";

export const BELL_BOX = { w: 72, h: 84 } as const;

/** Dew's hand bell, hanging from its paw: brass, a wooden grip. */
export function handBell(c: Ctx, light: HeightsLight) {
  const x = BELL_BOX.w / 2;
  form(
    c,
    (p) => {
      p.beginPath();
      p.roundRect(x - 6, 5, 12, 30, 6);
    },
    { x: x - 6, y: 5, w: 12, h: 30 },
    HEIGHTS.woodLit,
    light,
    { wood: "upright", line: 2.2, lineAlpha: 1 },
  );
  // The clapper, under the lip.
  c.beginPath();
  c.arc(x + 3, 74, 6, 0, Math.PI * 2);
  c.fillStyle = css(HEIGHTS.goldDeep);
  c.fill();
  ink(c, 2, 1);
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - 11, 32);
      p.bezierCurveTo(x - 24, 38, x - 19, 58, x - 29, 70);
      p.quadraticCurveTo(x, 78, x + 29, 70);
      p.bezierCurveTo(x + 19, 58, x + 24, 38, x + 11, 32);
      p.quadraticCurveTo(x, 28, x - 11, 32);
      p.closePath();
    },
    { x: x - 29, y: 28, w: 58, h: 50 },
    HEIGHTS.gold,
    light,
    { grain: 0.25, line: 2.2, lineAlpha: 1 },
  );
  blob(c, x + light.side * 9, 48, 5, 13, HEIGHTS.goldLit, 0.8);
}
