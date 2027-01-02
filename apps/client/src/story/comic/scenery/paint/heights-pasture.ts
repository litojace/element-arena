/**
 * What the Sheep Field has (chapter 4): the shepherd's crook the trail's fence
 * has leaning on it, and the dream's pond that isn't there, laid over the
 * comic's modeled field.
 */
import { css, ink, pen, type Ctx } from "./brush";
import { HEIGHTS, lit, type HeightsLight } from "./heights-light";

/** A shepherd's crook stood in the turf at (x, y), its top `lean` across. */
export function crook(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  lean: number,
  light: HeightsLight,
) {
  const r = h * 0.12;
  const [tx, ty] = [x + lean, y - h + r];
  const line = () => {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(tx, ty);
    // Round over the top to the left, its end turned up.
    c.bezierCurveTo(
      tx - r * 0.2,
      ty - r * 1.5,
      tx - r * 2.1,
      ty - r * 1.4,
      tx - r * 2.1,
      ty - r * 0.1,
    );
    c.quadraticCurveTo(tx - r * 2.1, ty + r * 0.55, tx - r * 1.5, ty + r * 0.5);
  };
  c.lineCap = "round";
  c.lineJoin = "round";
  line();
  ink(c, 13.5, 0.8);
  line();
  c.lineWidth = pen(10);
  c.strokeStyle = css(lit(HEIGHTS.woodLit, -0.1, light));
  c.stroke();
  // Its lit side.
  c.save();
  c.translate(light.side * 1.6, -0.6);
  line();
  c.lineWidth = pen(3);
  c.strokeStyle = css(lit(HEIGHTS.woodLit, 1, light), 0.8);
  c.stroke();
  c.restore();
}

export const POND_BOX = { w: 420, h: 96 } as const;

/**
 * A pond that isn't there: rings on nothing, round whoever floats on it, and
 * two lily pads that are as sure of the water as they are.
 */
export function dreamtPond(c: Ctx, light: HeightsLight) {
  const x = POND_BOX.w / 2,
    y = POND_BOX.h * 0.54;
  const oval = (r: number) => {
    c.beginPath();
    c.ellipse(x, y, r, r * 0.19, 0, 0, Math.PI * 2);
  };
  const water = c.createRadialGradient(x, y, 0, x, y, 200);
  const blue = HEIGHTS.cloth.sky;
  water.addColorStop(0, css(blue, 0.62));
  water.addColorStop(0.6, css(blue, 0.34));
  water.addColorStop(1, css(blue, 0));
  c.save();
  c.translate(0, y * 0.81);
  c.scale(1, 0.19);
  c.beginPath();
  c.arc(x, y, 200, 0, Math.PI * 2);
  c.fillStyle = water;
  c.fill();
  c.restore();
  [
    [92, 0.85],
    [134, 0.6],
    [178, 0.32],
  ].forEach(([r, a]) => {
    oval(r);
    c.lineWidth = pen(3);
    c.strokeStyle = css(lit(HEIGHTS.cream, 0.4, light), a);
    c.stroke();
  });
  for (const [px, py, r, turn] of [
    [70, 58, 30, 0.5],
    [338, 38, 24, 2.4],
  ]) {
    c.beginPath();
    c.moveTo(px, py);
    c.ellipse(px, py, r, r * 0.34, 0, turn, turn + Math.PI * 1.86);
    c.closePath();
    c.fillStyle = css(lit(HEIGHTS.cloth.mint, light.side < 0 ? 0 : 0.3, light));
    c.fill();
    ink(c, 1.8, 0.55);
  }
}
