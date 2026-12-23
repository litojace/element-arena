/**
 * What Prismell's light does to the hall while it is all the way up
 * (chapter 5, before the Keeper): it stands in the middle as a shape of
 * light, and whatever is in front of it goes white.
 */
import { FRAME } from "../vale-frame";
import { bloom, css, trace, type Ctx } from "./brush";
import { rod } from "./gardens-build";
import { PROM } from "./promenade-palette";

/** The shape's picture: a shell's dome somewhere in the light. */
export const LIGHT_SHAPE = { w: 900, h: 800 } as const;

/** Prismell's outline from the side, `grow` px fatter: shell, foot, head, antennae. */
function outline(c: Ctx, grow: number) {
  const { w, h } = LIGHT_SHAPE;
  const foot = h - 90,
    x = w / 2;
  const ball = (bx: number, by: number, rx: number, ry = rx) => {
    c.beginPath();
    c.ellipse(bx, by, rx + grow, ry + grow, 0, 0, Math.PI * 2);
    c.fill();
  };
  ball(x + 75, foot - 225, 205, 210);
  // The foot, long and low, to a tip behind.
  c.beginPath();
  c.moveTo(x - 190, foot - 95 - grow);
  c.quadraticCurveTo(x - 170, foot + grow, x - 40, foot + grow);
  c.lineTo(x + 270 + grow, foot + grow);
  c.quadraticCurveTo(x + 320 + grow, foot - 30, x + 250, foot - 55 - grow);
  c.quadraticCurveTo(x + 40, foot - 110, x - 60, foot - 190);
  c.closePath();
  c.fill();
  ball(x - 195, foot - 160, 105);
  c.lineCap = "round";
  for (const [tx, ty] of [
    [-235, -345],
    [-165, -365],
  ] as const) {
    c.beginPath();
    c.moveTo(x - 195, foot - 230);
    c.quadraticCurveTo(x + tx + 14, foot - 290, x + tx, foot + ty);
    rod(c, 22 + grow * 2, String(c.strokeStyle));
    ball(x + tx, foot + ty, 21);
  }
}

/** Prismell, too bright to look at: its outline is all there is to see. */
export function lightShape(c: Ctx) {
  const { w, h } = LIGHT_SHAPE;
  const x = w / 2;
  bloom(c, x, h * 0.52, w * 0.5, h * 0.5, PROM.white, 0.95);
  bloom(c, x, h * 0.55, w * 0.42, h * 0.42, PROM.goldLit, 0.7);
  // Rays, long and soft.
  c.save();
  c.filter = "blur(5px)";
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + 0.1,
      long = i % 2 ? 370 : 300,
      half = 0.035;
    const at = (turn: number, r: number): [number, number] => [
      x + Math.cos(turn) * r * 1.08,
      h * 0.52 + Math.sin(turn) * r,
    ];
    trace(c, [at(a - half * 2, 150), at(a, long), at(a + half * 2, 150)]);
    c.fillStyle = css(PROM.white, 0.4);
    c.fill();
  }
  c.restore();
  c.save();
  for (const [grow, blur, col, a] of [
    [20, 12, PROM.goldLit, 0.85],
    [0, 4, PROM.white, 1],
  ] as const) {
    c.filter = `blur(${blur}px)`;
    c.fillStyle = c.strokeStyle = css(col, a);
    outline(c, grow);
  }
  c.restore();
}

/** Over everybody in the hall: white, thinner to the left where the door is. */
export function whiteOut(c: Ctx) {
  const g = c.createLinearGradient(0, 0, FRAME.w, 0);
  g.addColorStop(0.15, css(PROM.white, 0.2));
  g.addColorStop(0.4, css(PROM.white, 0.62));
  g.addColorStop(0.62, css(PROM.white, 0.74));
  g.addColorStop(1, css(PROM.white, 0.6));
  c.fillStyle = g;
  c.fillRect(0, 0, FRAME.w, FRAME.h);
}
