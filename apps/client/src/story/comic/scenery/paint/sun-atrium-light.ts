/**
 * What Prismell's light does to the hall while it is all the way up
 * (chapter 5, before the Keeper): it stands in the middle as a shape of
 * light, and whatever is in front of it goes white.
 */
import { canvas2d } from "../../../../app/canvas2d";
import { drawKeeper } from "../../../stickers/paint/keeper-figure";
import { FRAME } from "../vale-frame";
import { bloom, css, trace, type Ctx } from "./brush";
import { PROM } from "./promenade-palette";

/** The shape's picture: Prismell somewhere in the light. */
export const LIGHT_SHAPE = { w: 900, h: 800 } as const;

/** Where Prismell stands in it, as tall as when it comes out of the light. */
const STANDS = { x: 446, y: 686, scale: 2.1 } as const;

/** Its 2.0 drawing as one flat shape in `color`, on a canvas like `c`'s. */
function silhouette(c: Ctx, color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = c.canvas.width;
  canvas.height = c.canvas.height;
  const flat = canvas2d(canvas, "sun-atrium-light: Prismell's shape");
  flat.setTransform(c.getTransform());
  drawKeeper(
    flat,
    { id: "prismatail", pose: {}, facing: 6 },
    { ...STANDS, without: /^ground/ },
  );
  flat.globalCompositeOperation = "source-in";
  flat.fillStyle = color;
  flat.fillRect(0, 0, LIGHT_SHAPE.w, LIGHT_SHAPE.h);
  return canvas;
}

/** The turns a shape is laid at, faint each time, to glow all round. */
const TURNS = 32;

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
    [12, 12, PROM.goldLit, 0.07],
    [0, 3, PROM.white, 1],
  ] as const) {
    const shape = silhouette(c, css(col, 1));
    c.filter = `blur(${blur}px)`;
    c.globalAlpha = a;
    for (let i = 0; i < (grow ? TURNS : 1); i++) {
      const turn = (i / TURNS) * Math.PI * 2;
      c.drawImage(
        shape,
        Math.cos(turn) * grow,
        Math.sin(turn) * grow,
        LIGHT_SHAPE.w,
        LIGHT_SHAPE.h,
      );
    }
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
