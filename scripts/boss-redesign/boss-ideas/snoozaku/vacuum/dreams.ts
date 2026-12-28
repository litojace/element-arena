// What it has eaten: a few big dreams, each a thing you know at once. None is a
// star, a moon, a wave or a ring, the raid's four runes.
import {
  line,
  linear,
  radial,
  type Ctx,
} from "../../../../../apps/client/src/boss-redesign/kit/brush";
import type { Rgb } from "../../materials";

type Draw = (ctx: Ctx) => void;
const PEN = "#24164f";
/** Fill a shape and pen it. Dreams are drawn about 1 unit either way. */
const cut = (ctx: Ctx, p: Path2D, fill: string | CanvasGradient) => {
  line(ctx, p, PEN, 0.3);
  ctx.fillStyle = fill;
  ctx.fill(p);
};
const discs = (list: number[][]) => {
  const p = new Path2D();
  for (const [x, y, r] of list) {
    p.moveTo(x + r, y);
    p.arc(x, y, r, 0, Math.PI * 2);
  }
  return p;
};
const poly = (...pts: number[][]) => {
  const p = new Path2D();
  pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  p.closePath();
  return p;
};
const down = (ctx: Ctx, top: string, low: string) =>
  linear(ctx, { x: 0, y: -0.8 }, { x: 0, y: 0.8 }, [
    [0, top],
    [1, low],
  ]);
const sheep: Draw = (ctx) => {
  for (const x of [-0.32, 0.3]) line(ctx, poly([x, 0.4], [x, 0.86]), PEN, 0.26);
  cut(
    ctx,
    discs([
      [-0.5, 0.05, 0.4],
      [-0.1, -0.3, 0.42],
      [0.36, -0.14, 0.42],
      [0.42, 0.26, 0.34],
      [-0.1, 0.28, 0.44],
    ]),
    down(ctx, "#ffffff", "#ffe3c4"),
  );
  const face = new Path2D();
  face.ellipse(-0.74, -0.06, 0.32, 0.4, 0.25, 0, Math.PI * 2);
  cut(ctx, face, "#5b3f86");
  ctx.fillStyle = "#ffffff";
  ctx.fill(discs([[-0.84, -0.1, 0.1]]));
};
const boat: Draw = (ctx) => {
  cut(ctx, poly([0, -0.95], [0.5, 0.12], [-0.5, 0.12]), "#fff3dc");
  cut(ctx, poly([0, -0.95], [0.5, 0.12], [0, 0.12]), "#ffc79a");
  cut(
    ctx,
    poly(
      [-1, -0.12],
      [-0.5, 0.12],
      [0.5, 0.12],
      [1, -0.12],
      [0.62, 0.7],
      [-0.62, 0.7],
    ),
    down(ctx, "#ffffff", "#ffd9ae"),
  );
};
const fish: Draw = (ctx) => {
  cut(ctx, poly([0.4, 0], [1.05, -0.52], [0.9, 0], [1.05, 0.52]), "#ff8a3c");
  const body = new Path2D();
  body.ellipse(-0.12, 0, 0.76, 0.52, 0, 0, Math.PI * 2);
  cut(ctx, body, down(ctx, "#ffd35c", "#ff8a3c"));
  ctx.fillStyle = PEN;
  ctx.fill(discs([[-0.5, -0.1, 0.12]]));
};
const balloon: Draw = (ctx) => {
  const string = new Path2D();
  string.moveTo(0, 0.5);
  string.quadraticCurveTo(0.3, 0.8, 0, 1.15);
  line(ctx, string, PEN, 0.16);
  const skin = new Path2D();
  skin.ellipse(0, -0.2, 0.62, 0.74, 0, 0, Math.PI * 2);
  cut(ctx, skin, down(ctx, "#ff9db8", "#e23a5e"));
  const shine = new Path2D();
  shine.ellipse(-0.24, -0.5, 0.13, 0.2, 0.5, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.fill(shine);
};
const cloud: Draw = (ctx) =>
  cut(
    ctx,
    discs([
      [-0.5, 0.16, 0.38],
      [0, -0.12, 0.5],
      [0.52, 0.14, 0.38],
      [0, 0.24, 0.36],
    ]),
    down(ctx, "#ffffff", "#cbbcff"),
  );
const DREAMS = { sheep, boat, fish, balloon, cloud };

export interface Dream {
  what: keyof typeof DREAMS;
  x: number;
  y: number;
  size: number;
  turn?: number;
}
export function paintDream(ctx: Ctx, { what, x, y, size, turn = 0 }: Dream) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = radial(ctx, { x: 0, y: 0 }, size * 1.7, [
    [0, "rgba(255,236,170,0.6)"],
    [1, "rgba(255,236,170,0)"],
  ]);
  ctx.fillRect(-size * 2, -size * 2, size * 4, size * 4);
  ctx.rotate(turn);
  ctx.scale(size, size);
  DREAMS[what](ctx);
  ctx.restore();
}

export interface BagLook {
  /** Its light, from the middle out. */
  glow: [string, string, string];
  dreams: Dream[];
  /** Streaks of a whirl round its middle. */
  whirl?: string;
}
/** Texels to a unit, and how far the picture reaches: the bag is 1 high. */
const FINE = 170,
  REACH = 1.5;
/** The bag's inside as a picture, read at a point: (0, 0) is its middle. */
export function insideOfBag({ glow, dreams, whirl }: BagLook) {
  const canvas = document.createElement("canvas"),
    side = Math.round(FINE * REACH * 2);
  canvas.width = canvas.height = side;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw Error("no 2D canvas for the inside of Snoozaku's bag");
  ctx.setTransform(FINE, 0, 0, FINE, side / 2, side / 2);
  ctx.fillStyle = radial(ctx, { x: -0.1, y: 0.05 }, 1.25, [
    [0, glow[0]],
    [0.55, glow[1]],
    [1, glow[2]],
  ]);
  ctx.fillRect(-REACH, -REACH, REACH * 2, REACH * 2);
  if (whirl)
    for (let i = 0; i < 5; i++) {
      const arc = new Path2D(),
        r = 0.34 + i * 0.17;
      arc.ellipse(0, 0, r * 1.15, r, 0, i * 2.4, i * 2.4 + 2.1);
      line(ctx, arc, whirl, 0.07);
    }
  for (const d of dreams) paintDream(ctx, d);
  const { data } = ctx.getImageData(0, 0, side, side),
    held = (v: number) =>
      Math.min(side - 1, Math.max(0, Math.round((v + REACH) * FINE)));
  return (x: number, y: number): Rgb => {
    const o = (held(y) * side + held(x)) * 4;
    return [data[o], data[o + 1], data[o + 2]];
  };
}
