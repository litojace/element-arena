// His eyes: lamp-gold and half shut, very pleased with himself, and the looks
// the fight puts on them. Each is a piece of its own, with its blush.
import {
  dot,
  inside,
  line,
  linear,
  radial,
  ribbon,
  wash,
  type Ctx,
} from "../kit/brush";
import { alpha } from "../kit/color";
import { VIEWS, vec, type Pt } from "../kit/view";
import type { Expression } from "../inkpurr/face";
import { laidOn, lieOn, type Lying } from "../sculpt/laid";
import { LINE } from "./palette";
import { TRUNK } from "./solids";

interface Lids {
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
  /** Lit from behind: cross. */
  lit?: boolean;
}
/** `side`: −1 the eye on the viewer's left, 1 the one on the right. */
function paintOpenEye(ctx: Ctx, at: Pt, side: number, e: Lids) {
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
      [0.5, e.lit ? "#ffe05a" : "#ffc22e"],
      [0.85, e.lit ? "#ffab22" : "#e07d12"],
      [1, e.lit ? "#dc6a0a" : "#a84a08"],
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
            // Thin at its root too: no flat end pokes into the eye.
            w: thick * (1 - t) * Math.min(1, t * 3) + 0.25,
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

const GOLD = "#ffc83a";
/** Shut, screwed up or spinning: gold on a dark edge, so it reads on ink. */
function paintMark(
  ctx: Ctx,
  at: Pt,
  side: number,
  { w, h }: { w: number; h: number },
  look: "closed" | "hurt" | "dizzy",
) {
  const mark = new Path2D(),
    P = (u: number, v: number): [number, number] => [
      at.x + side * u * w,
      at.y + v * h,
    ];
  if (look === "closed") {
    mark.moveTo(...P(1.16, -0.12));
    mark.quadraticCurveTo(...P(0.1, 1.05), ...P(-0.92, 0.16));
  } else if (look === "hurt") {
    mark.moveTo(...P(0.86, -0.6));
    mark.lineTo(...P(-0.72, 0.06));
    mark.lineTo(...P(0.86, 0.68));
  } else
    for (let i = 0; i <= 44; i++) {
      const a = (i / 44) * Math.PI * 4.6,
        r = 1.5 + (i / 44) * h * 0.92,
        [x, y] = [at.x + (Math.cos(a) * r * w) / h, at.y + Math.sin(a) * r];
      if (i) mark.lineTo(x, y);
      else mark.moveTo(x, y);
    }
  line(ctx, mark, LINE, 8);
  line(ctx, mark, GOLD, 3.8);
}

const SIZE_OF = { w: 21, h: 18.5 };
type Open = Omit<Lids, "w" | "h"> & { big?: number };
const LOOKS: Partial<Record<Expression, Open>> = {
  // Half shut, cheeks up: it has just eaten your lantern.
  idle: {
    lid: 0.33,
    slant: -0.05,
    smile: 0.34,
    look: { x: 0.1, y: 0.12 },
    pupil: 0.36,
  },
  glare: {
    lid: 0.36,
    slant: 0.42,
    smile: 0.2,
    look: { x: 0, y: 0.1 },
    pupil: 0.27,
  },
  wide: {
    lid: -0.2,
    slant: 0,
    smile: 0,
    look: { x: 0, y: 0 },
    pupil: 0.4,
    big: 1.1,
  },
  // The lids flat, one thought from trouble.
  annoyed: {
    lid: 0.42,
    slant: 0.34,
    smile: 0.12,
    look: { x: 0.12, y: 0.1 },
    pupil: 0.24,
  },
  feral: {
    lid: 0.2,
    slant: 0.66,
    smile: 0.05,
    look: { x: 0, y: 0 },
    pupil: 0.13,
    lit: true,
    big: 1.1,
  },
};

/** The skull at his eyes, and how far each is from its middle (radians). */
const ROUND = { x: 77, z: 62 },
  APART = 0.46;
/** A place on his face from the front: `turn` from its middle, at a height. */
export const inFront = (turn: number, y: number): Pt =>
  VIEWS[0].at(vec(ROUND.x * Math.sin(turn), y, ROUND.z * Math.cos(turn)));
/** The face slides back toward us a little as he turns, or from the side one
 *  this broad would be half round the corner. In degrees, by view. */
export const INK_SLID = [0, 14, 36];
/** Where the front face goes as he turns. */
export const onInk = laidOn({
  skin: TRUNK,
  views: VIEWS.slice(0, 3),
  slid: INK_SLID,
  axis: 12,
});
/** Under this share of its width an eye is a sliver, and not drawn. */
const SLIVER = 0.2;

export interface InkEye extends Lying {
  /** −1 the one on our left, 1 on our right. */
  side: number;
}
/** The eyes a view shows, each lying as his skin does there. */
export const eyesAt = (view: number): InkEye[] =>
  [-1, 1]
    .map((side) => ({
      side,
      ...lieOn(onInk, view, inFront(APART * side, 164), SIZE_OF),
    }))
    .filter(({ across }) => across.x > SLIVER);
/** His blush under an eye, all of it on his cheek. */
function paintBlush(ctx: Ctx, view: number, side: number) {
  const size = { w: 15, h: 8.5 },
    { x, y, across } = lieOn(onInk, view, inFront(side * 0.74, 143), size);
  if (across.x < SLIVER) return;
  wash(
    ctx,
    x,
    y,
    size.w * across.x,
    size.h,
    alpha("#ff5f93", 0.5),
    alpha("#ff5f93", 0),
    0,
    0.25,
  );
}

export function paintEyes(ctx: Ctx, view: number, expression: Expression) {
  for (const { side, x, y, across, down } of eyesAt(view)) {
    paintBlush(ctx, view, side);
    ctx.save();
    ctx.transform(across.x, across.y, down.x, down.y, x, y);
    const at = { x: 0, y: 0 },
      { w, h } = SIZE_OF,
      open = LOOKS[expression];
    if (open) {
      const big = open.big ?? 1,
        // Turned, it grows away from his nose and from the edge of his face.
        grown = view ? { x: (1 - big) * w, y: 0 } : at;
      paintOpenEye(ctx, grown, side, { ...open, w: w * big, h: h * big });
    } else
      paintMark(
        ctx,
        at,
        side,
        { w, h },
        expression as "closed" | "hurt" | "dizzy",
      );
    ctx.restore();
  }
}
