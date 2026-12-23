/**
 * What Prismell's light does to the hall while it is all the way up
 * (chapter 5, before the Keeper): it stands in the middle as a shape of
 * light, and whatever is in front of it goes white.
 */
import { canvas2d } from "../../../../app/canvas2d";
import { drawPrismellStill } from "../../../../boss-prismell";
import { FRAME } from "../vale-frame";
import { bloom, css, trace, type Ctx } from "./brush";
import { PROM } from "./promenade-palette";

/** The shape's picture: a shell's dome somewhere in the light. */
export const LIGHT_SHAPE = { w: 900, h: 800 } as const;

/** Where Prismell stands in it, looking left, and how big: as it does once
 *  the light has faded and it is there (chapter-5-atrium.ts). */
const STANDS = { x: LIGHT_SHAPE.w / 2, foot: 698, k: 2.55 } as const;
const LOOKS_LEFT = 6;

/** A picture of its size, for its outline. */
function surface(what: string) {
  const { w, h } = LIGHT_SHAPE;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return { canvas, c: canvas2d(canvas, `the shape of light: ${what}`) };
}

/** The boss's own drawing, whichever it is, all in one color. */
function inColor(boss: HTMLCanvasElement, color: string) {
  const { canvas, c } = surface(color);
  c.drawImage(boss, 0, 0);
  c.globalCompositeOperation = "source-in";
  c.fillStyle = color;
  c.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
}

/** The outline `grow` px fatter: laid round itself in a ring. */
function halo(c: Ctx, shape: HTMLCanvasElement, grow: number) {
  const turns = grow ? 24 : 1;
  for (let i = 0; i < turns; i++) {
    const a = (i / turns) * Math.PI * 2;
    c.drawImage(shape, Math.cos(a) * grow, Math.sin(a) * grow, ...SHAPE_SIZE);
  }
}
const SHAPE_SIZE = [LIGHT_SHAPE.w, LIGHT_SHAPE.h] as const;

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
  const boss = surface("Prismell");
  drawPrismellStill(boss.c, STANDS.x, STANDS.foot, STANDS.k, LOOKS_LEFT);
  c.save();
  for (const [grow, blur, col, a] of [
    [9, 13, PROM.goldLit, 0.4],
    [0, 4, PROM.white, 1],
  ] as const) {
    c.filter = `blur(${blur}px)`;
    c.globalAlpha = a;
    halo(c, inColor(boss.canvas, css(col)), grow);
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
