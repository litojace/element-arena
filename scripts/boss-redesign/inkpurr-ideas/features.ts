// A cat's features, drawn over the ink: sleepy lamp-gold eyes, a pleased
// mouth, whiskers, the crescent and what drips.
import {
  blob,
  dot,
  inside,
  line,
  linear,
  radial,
  ribbon,
  wash,
  type Ctx,
} from "../../../apps/client/src/boss-redesign/kit/brush";
import { alpha, mix } from "../../../apps/client/src/boss-redesign/kit/color";
import type { Pt } from "../../../apps/client/src/boss-redesign/kit/view";

export const LINE = "#0a0419";

export interface EyeLook {
  /** Half its width and height. */
  w: number;
  h: number;
  /** How far the lid has come down: 0 open, 1 shut. */
  lid: number;
  /** The lid's slant: above zero its inner end is lower (cross). */
  slant: number;
  /** How far the cheek pushes up from below. */
  smile: number;
  /** Where it looks: −1 to 1 across and down. */
  look: Pt;
  /** The pupil's width, of the iris. */
  pupil: number;
}
/** `side`: −1 the eye on the viewer's left, 1 the one on the right. */
export function paintEye(ctx: Ctx, at: Pt, side: number, e: EyeLook) {
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.scale(side, 1);
  const { w, h } = e,
    top = -h + 2 * h * e.lid,
    // x > 0 is the outer corner, which sits a little higher: a cat's.
    ball = new Path2D();
  ball.moveTo(-w, h * 0.3);
  ball.bezierCurveTo(-w * 0.8, -h * 0.85, w * 0.25, -h * 1.35, w, -h * 0.28);
  ball.bezierCurveTo(w * 0.85, h * 0.75, -w * 0.45, h * 1.3, -w, h * 0.3);
  const lidAt = (x: number) =>
      top + (x / w) * -h * e.slant + ((x / w) ** 2 - 0.4) * h * 0.16,
    lid = new Path2D();
  lid.moveTo(-w * 1.4, -h * 2.4);
  for (let i = 0; i <= 14; i++) {
    const x = w * (-1.4 + (2.8 * i) / 14);
    lid.lineTo(x, lidAt(x));
  }
  lid.lineTo(w * 1.4, -h * 2.4);
  lid.closePath();
  // A dark socket, so the gold stands out of the ink.
  line(ctx, ball, LINE, 5);
  inside(ctx, ball, () => {
    ctx.fillStyle = linear(ctx, { x: 0, y: -h }, { x: 0, y: h }, [
      [0, "#e2951c"],
      [0.45, "#ffcf43"],
      [1, "#fff1a0"],
    ]);
    ctx.fillRect(-w * 1.2, -h * 1.4, w * 2.4, h * 2.8);
    const ix = e.look.x * w * 0.3 * side,
      iy = e.look.y * h * 0.25 - h * 0.02,
      r = h * 1.02;
    ctx.fillStyle = radial(ctx, { x: ix, y: iy + r * 0.35 }, r * 1.1, [
      [0, "#fff3a6"],
      [0.5, "#ffc22e"],
      [0.85, "#e07d12"],
      [1, "#a84a08"],
    ]);
    ctx.beginPath();
    ctx.arc(ix, iy, r, 0, Math.PI * 2);
    ctx.fill();
    dot(ctx, ix, iy, r * e.pupil, r * 0.92, "#16062a");
    // The lid's shadow on the eye.
    ctx.save();
    ctx.translate(0, h * 0.3);
    ctx.fillStyle = "rgba(96,30,8,0.42)";
    ctx.fill(lid);
    ctx.restore();
    // Two lights: the sky's, and the lantern's from below.
    dot(ctx, ix - side * r * 0.34, iy - r * 0.02, r * 0.27, r * 0.3, "#fffef6");
    dot(ctx, ix + side * r * 0.36, iy + r * 0.5, r * 0.13, r * 0.13, "#fff6d0");
    ctx.fillStyle = "#180b40";
    ctx.fill(lid);
    ctx.save();
    ctx.translate(0, -h * 0.34);
    ctx.fillStyle = "#2a1768";
    ctx.fill(lid);
    ctx.restore();
    // The cheek under it.
    if (e.smile) {
      const cheek = new Path2D();
      cheek.ellipse(
        0,
        h * (2.2 - e.smile),
        w * 1.5,
        h * 1.1,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fillStyle = "#2a1250";
      ctx.fill(cheek);
      line(ctx, cheek, LINE, 2.6);
    }
    // The lid's own edge.
    const rim = new Path2D();
    for (let i = 0; i <= 14; i++) {
      const x = w * (-1.4 + (2.8 * i) / 14);
      if (i) rim.lineTo(x, lidAt(x));
      else rim.moveTo(x, lidAt(x));
    }
    line(ctx, rim, LINE, 3.4);
  });
  // The liner's wing, and two lashes with it.
  const wing = (a: Pt, b: Pt, c: Pt, thick: number) => {
    ctx.fillStyle = LINE;
    ctx.fill(
      ribbon(
        Array.from({ length: 9 }, (_, i) => {
          const t = i / 8,
            u = 1 - t;
          return {
            x: u * u * a.x + 2 * u * t * b.x + t * t * c.x,
            y: u * u * a.y + 2 * u * t * b.y + t * t * c.y,
            w: thick * (1 - t) + 0.25,
          };
        }),
      ),
    );
  };
  const y = Math.max(-h * 0.28, lidAt(w));
  wing(
    { x: w * 0.78, y },
    { x: w * 1.2, y: y + 1 },
    { x: w * 1.38, y: y - h * 0.45 },
    3,
  );
  ctx.restore();
}

export type Mouth = "smug" | "gulp" | "hiss" | "wavy";
export function paintMuzzle(ctx: Ctx, at: Pt, mouth: Mouth) {
  ctx.save();
  ctx.translate(at.x, at.y);
  // The nose: a small wet heart.
  const nose = new Path2D();
  nose.moveTo(0, 5);
  nose.bezierCurveTo(-3, 3.6, -7, 0.6, -5.4, -2);
  nose.bezierCurveTo(-4, -4.2, -1.2, -3.2, 0, -2.6);
  nose.bezierCurveTo(1.2, -3.2, 4, -4.2, 5.4, -2);
  nose.bezierCurveTo(7, 0.6, 3, 3.6, 0, 5);
  line(ctx, nose, LINE, 2.4);
  ctx.fillStyle = "#e0709c";
  ctx.fill(nose);
  dot(ctx, -2, -1.4, 1.7, 1, "#ffd6e4", -0.3);
  const lips = new Path2D();
  if (mouth === "smug") {
    // Wide, higher on one side, very pleased with itself.
    const open = new Path2D();
    open.moveTo(-13, 11.6);
    open.quadraticCurveTo(-5, 15, 0, 9.6);
    open.quadraticCurveTo(6, 16, 17, 10.2);
    open.quadraticCurveTo(12, 22, 3, 21.6);
    open.quadraticCurveTo(-8, 21, -13, 11.6);
    ctx.fillStyle = "#5c1030";
    ctx.fill(open);
    inside(ctx, open, () => dot(ctx, 3, 22, 9, 5.4, "#ff8794"));
    line(ctx, open, LINE, 2.2);
    lips.moveTo(-24, 5.4);
    lips.bezierCurveTo(-21, 15, -6, 17, 0, 9.4);
    lips.bezierCurveTo(7, 17.6, 25, 14.6, 28, 2.2);
    line(ctx, lips, LINE, 3.4);
    fang(ctx, 11.5, 12.6, 1);
    fang(ctx, -9, 12.8, 0.72);
  }
  ctx.restore();
}
function fang(ctx: Ctx, x: number, y: number, k: number) {
  const p = new Path2D();
  p.moveTo(x - 3.4 * k, y - 0.6);
  p.quadraticCurveTo(x - 1.4 * k, y + 6 * k, x + 0.4 * k, y + 8.4 * k);
  p.quadraticCurveTo(x + 2.8 * k, y + 5 * k, x + 3.6 * k, y - 1.2);
  p.closePath();
  ctx.fillStyle = "#fffdf4";
  ctx.fill(p);
  line(ctx, p, LINE, 1.3);
}
/** A thread of ink from the cheek, with a bead run to its end. */
export function paintWhisker(ctx: Ctx, a: Pt, b: Pt, c: Pt, bead: number) {
  const nodes = Array.from({ length: 15 }, (_, i) => {
    const t = i / 14,
      u = 1 - t;
    return {
      x: u * u * a.x + 2 * u * t * b.x + t * t * c.x,
      y: u * u * a.y + 2 * u * t * b.y + t * t * c.y,
      w: 1.5 * Math.sin(Math.min(1, t * 5 + 0.12) * 1.57) * (1 - t * 0.7) + 0.2,
    };
  });
  const thread = ribbon(nodes);
  line(ctx, thread, LINE, 3);
  ctx.fillStyle = "#a48cf5";
  ctx.fill(thread);
  paintDrop(ctx, { x: c.x, y: c.y + bead * 0.7 }, bead, 0.7);
}
/** A hanging or falling drop, `r` round. */
export function paintDrop(ctx: Ctx, at: Pt, r: number, tail = 1.4, up = false) {
  ctx.save();
  ctx.translate(at.x, at.y);
  if (up) ctx.scale(1, -1);
  const p = new Path2D();
  p.moveTo(0, -r * (1 + tail));
  p.bezierCurveTo(r * 0.3, -r * (0.6 + tail * 0.4), r, -r * 0.6, r, 0);
  p.arc(0, 0, r, 0, Math.PI);
  p.bezierCurveTo(
    -r,
    -r * 0.6,
    -r * 0.3,
    -r * (0.6 + tail * 0.4),
    0,
    -r * (1 + tail),
  );
  line(ctx, p, LINE, Math.min(3, r * 0.8));
  ctx.fillStyle = radial(ctx, { x: 0, y: r * 0.2 }, r * 1.6, [
    [0, "#5a35bd"],
    [0.6, "#2c1670"],
    [1, "#1a0c45"],
  ]);
  ctx.fill(p);
  ctx.scale(1, up ? -1 : 1);
  dot(
    ctx,
    -r * 0.34,
    -r * 0.2,
    r * 0.24,
    r * 0.34,
    "rgba(247,243,255,0.95)",
    0.3,
  );
  ctx.restore();
}
/** The crescent, round the origin, `r` out; its horns point along +x. */
export const crescentOf = (r: number) => {
  const p = new Path2D();
  p.arc(0, 0, r, -0.78, 0.78, true);
  p.arc(r * 0.52, 0, r * 0.73, 1.3, -1.3, false);
  p.closePath();
  return p;
};
export function paintCrescent(ctx: Ctx, at: Pt, r: number, turn: number) {
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.rotate(turn);
  const shape = crescentOf(r);
  line(ctx, shape, LINE, 5);
  ctx.fillStyle = radial(ctx, { x: r * 0.3, y: 0 }, r * 1.5, [
    [0, "#fffbe0"],
    [0.45, "#ffe680"],
    [0.75, "#ffc637"],
    [1, "#ef9a1a"],
  ]);
  ctx.fill(shape);
  inside(ctx, shape, () => {
    // The last of the tail runs on along its outer edge, turning to gold.
    const from = Math.PI / 2 - turn;
    for (let i = 0; i <= 26; i++) {
      const t = i / 26,
        a = from + 0.35 - t * 1.7,
        size = r * (0.24 * (1 - t) ** 0.8 + 0.02);
      dot(
        ctx,
        Math.cos(a) * r,
        Math.sin(a) * r,
        size,
        size,
        mix("#2a1470", "#d8763a", t, 0.85 * (1 - t) + 0.05),
      );
    }
    line(ctx, shape, "rgba(255,252,225,0.85)", 2.4);
  });
  ctx.restore();
}
export const blush = (ctx: Ctx, at: Pt, rx: number, ry: number, turn = 0) =>
  wash(
    ctx,
    at.x,
    at.y,
    rx,
    ry,
    alpha("#ff5f93", 0.5),
    alpha("#ff5f93", 0),
    turn,
    0.25,
  );
export { blob };
