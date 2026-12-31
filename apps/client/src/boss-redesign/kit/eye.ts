// One eye of a boss, wet and heavy-lidded: a dark lash line above, a fold of
// skin over it. A look is how far the lids are down and how they tilt; the
// skin behind shows where a lid covers the eye.
import {
  dot,
  inside,
  line,
  linear,
  radial,
  through,
  wash,
  type Ctx,
} from "./brush";
import { alpha, tone, type Ramp } from "./color";
import type { Pt } from "./view";

export interface EyeColors {
  skin: Ramp;
  iris: Ramp;
  gleam: string;
  dark: string;
  /** A tear. */
  sky: string;
}
export interface Look {
  /** The upper lid: 0 wide open, 1 down; and its tilt, inner end down. */
  lid: number;
  tilt: number;
  /** The lower lid, pushed up by a cheek. */
  lower?: number;
  /** Where it looks (x across, towards the nose) and the pupil's size. */
  glance?: number;
  drop?: number;
  pupil?: number;
  /** A slit of a pupil in a lit iris. */
  lit?: boolean;
  big?: number;
  tear?: boolean;
  /** The crease of a pressed brow. */
  crease?: number;
}
const TAU = Math.PI * 2;
/** A lash: how many steps in from the outer corner, its reach out and up, its width. */
export type Lash = [back: number, out: number, up: number, thick: number];
const LASHES: Lash[] = [
  [0, 0.42, -0.24, 2.3],
  [2, 0.36, -0.44, 2],
  [4, 0.22, -0.52, 1.6],
];

export interface Eye {
  at: Pt;
  /** Half its width as it shows, and half its height. */
  w: number;
  h: number;
  /** 1 when its outer corner is on the right. */
  out: 1 | -1;
  /** A round iris this big, white beside it (else it all but fills the eye). */
  iris?: number;
  /** A plump lid, lit from above. */
  plump?: boolean;
  /** Its long lashes (else the usual three), and how fine its lash line is. */
  lashes?: Lash[];
  fine?: number;
  /** No lid round it: a bead set in smooth skin. */
  bare?: boolean;
  /** The outline of the head it is in: past it, only the lashes show. */
  within?: Path2D;
}
export function openEye(ctx: Ctx, eye: Eye, look: Look, m: EyeColors) {
  ctx.save();
  if (eye.within) ctx.clip(eye.within);
  const { top, tear } = lidsAndBall(ctx, eye, look, m);
  ctx.restore();
  lashes(ctx, top, eye, m);
  if (look.tear) {
    dot(ctx, tear.x, tear.y + 4, 3.8, 5.4, alpha(m.sky, 0.95));
    dot(ctx, tear.x - 1.2, tear.y + 2.4, 1.2, 1.7, m.gleam);
  }
}
/** All of an open eye but its lashes. Gives the upper lid's edge, and where a
 *  tear would hang. */
function lidsAndBall(ctx: Ctx, eye: Eye, look: Look, m: EyeColors) {
  const { at, w, h, out, iris, plump, bare, fine = 1 } = eye,
    { lid, tilt, lower = 0, glance = 0, drop = 0, pupil = 1 } = look;
  /** The lids' heights at u, −1 the nose side, 1 the outer corner. */
  const upper = (u: number) =>
      at.y -
      h * Math.sqrt(1 - Math.min(1, u * u) * 0.94) * (1 - lid * 1.15) -
      tilt * h * u * 0.62 +
      lid * h * 0.2 * u * u,
    under = (u: number) =>
      at.y +
      h * Math.sqrt(1 - Math.min(1, u * u) * 0.94) * (0.94 - lower * 1.3);
  const x = (u: number) => at.x + u * w * out,
    steps = Array.from({ length: 17 }, (_, i) => -1 + i / 8),
    top = steps.map((u) => ({ x: x(u), y: Math.min(upper(u), under(u) - 1) })),
    low = steps.map((u) => ({ x: x(u), y: under(u) })),
    shape = new Path2D();
  [...top, ...[...low].reverse()].forEach((p, i) =>
    i ? shape.lineTo(p.x, p.y) : shape.moveTo(p.x, p.y),
  );
  shape.closePath();

  // The socket's soft shade, and the fold of skin over the lid.
  wash(
    ctx,
    at.x,
    at.y,
    w * 1.45,
    h * 1.4,
    tone(m.skin, 0.12, 0.42),
    tone(m.skin, 0.12, 0),
  );
  const fold = steps.map((u, i) => ({
    x: at.x + u * w * 1.16 * out,
    y: plump
      ? // Over the whole ball of the eye, however far the lid is down.
        Math.min(
          at.y - h * (1.12 * Math.sqrt(1 - Math.min(1, u * u) * 0.9) + 0.12),
          top[i].y - h * 0.26,
        ) +
        lid * h * 0.24
      : top[i].y - h * (0.3 + 0.16 * (1 - u * u)) + Math.abs(u) ** 3 * h * 0.2,
  }));
  if (plump) plumpLid(ctx, fold, top, m);
  if (!bare) {
    line(
      ctx,
      through(fold.map((p) => ({ x: p.x, y: p.y - 1.8 }))),
      tone(m.skin, plump ? 0.86 : 1, plump ? 0.5 : 0.75),
      2.4,
    );
    line(
      ctx,
      through(fold),
      tone(m.skin, 0.1, plump ? 0.6 : 0.85),
      plump ? 1.2 : 1.7,
    );
  }
  if (look.crease)
    // A pressed brow: the skin bunches over the eye's inner end.
    line(
      ctx,
      through([
        { x: x(-1.5), y: upper(-1) + h * 0.02 },
        { x: x(-0.95), y: upper(-0.9) - h * 0.52 },
        { x: x(0.2), y: upper(0.1) - h * 0.72 },
      ]),
      tone(m.skin, 0.06, 0.85 * look.crease),
      3.4 * fine,
    );

  inside(ctx, shape, () => {
    ctx.fillStyle = iris ? alpha(m.gleam, 1) : tone(m.iris, 0);
    ctx.fillRect(at.x - w * 2, at.y - h * 2, w * 4, h * 4);
    // A sliver of white in the corners.
    for (const u of [-1, 1])
      wash(
        ctx,
        x(u * 1.02),
        at.y + h * 0.12,
        w * 0.34,
        h * 0.6,
        alpha(m.gleam, 0.85),
        alpha(m.gleam, 0),
      );
    const c = { x: at.x - glance * w * out, y: at.y + (0.04 + drop) * h },
      rx = iris ? iris * Math.min(1, w / h) : w * 0.9,
      ry = iris ?? h * 0.94;
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(rx, ry);
    ctx.fillStyle = radial(ctx, { x: 0, y: 0.05 }, 1, [
      [0, tone(m.iris, 0.3)],
      [0.55, tone(m.iris, look.lit ? 0.75 : 0.45)],
      [0.82, tone(m.iris, look.lit ? 0.95 : 0.55)],
      [0.93, tone(m.iris, 0.12)],
      [1, tone(m.iris, 0)],
    ]);
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, TAU);
    ctx.fill();
    // Threads of the iris, brighter low down where the light pools.
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU,
        low = 0.5 + 0.5 * Math.sin(a);
      ctx.strokeStyle = tone(m.iris, 0.6 + low * 0.4, 0.12 + 0.4 * low);
      ctx.lineWidth = 0.035;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 0.5, Math.sin(a) * 0.5);
      ctx.lineTo(Math.cos(a + 0.06) * 0.84, Math.sin(a + 0.06) * 0.84);
      ctx.stroke();
    }
    ctx.restore();
    wash(
      ctx,
      c.x,
      c.y + ry * 0.62,
      rx * 0.62,
      ry * 0.32,
      tone(m.iris, 0.92, 0.75),
      tone(m.iris, 0.92, 0),
    );
    dot(
      ctx,
      c.x,
      c.y,
      rx * (look.lit ? 0.2 : 0.54 * pupil),
      ry * (look.lit ? 0.6 : 0.56 * pupil),
      alpha(m.dark, 0.96),
    );
    // The lid's own shadow, then the light in the eye.
    ctx.fillStyle = linear(
      ctx,
      { x: 0, y: at.y - h * (1 - lid) },
      { x: 0, y: at.y + h * 0.15 },
      [
        [0, alpha(m.dark, 0.72)],
        [1, alpha(m.dark, 0)],
      ],
    );
    ctx.fillRect(at.x - w * 2, at.y - h * 2, w * 4, h * 2.2);
    const shine = Math.max(at.y - h * 0.36, upper(-0.2 * out) + h * 0.34);
    const spot = (iris ?? w) * (iris ? 0.27 : 0.25);
    dot(
      ctx,
      c.x - rx * 0.3,
      shine,
      spot,
      iris ? spot : h * 0.25,
      m.gleam,
      -0.3,
    );
    dot(
      ctx,
      c.x + rx * 0.34,
      c.y + ry * 0.36,
      w * 0.12,
      h * 0.12,
      alpha(m.gleam, 0.92),
    );
    dot(
      ctx,
      c.x + rx * 0.05,
      shine - h * 0.12,
      w * 0.07,
      h * 0.07,
      alpha(m.gleam, 0.8),
    );
  });
  // A wet lower rim, and the line under it.
  if (!bare)
    line(
      ctx,
      through(low.map((p) => ({ x: p.x, y: p.y + 1.5 }))),
      tone(m.skin, plump ? 0.8 : 1, plump ? 0.5 : 0.75),
      1.7,
    );
  line(ctx, through(low), alpha(m.dark, 0.8), 1.4 * fine);
  return { top, tear: { x: x(0.35), y: under(0.35) + 1 } };
}
/** The lid itself, from its fold to the lashes: a soft mound with the light on it. */
function plumpLid(ctx: Ctx, fold: Pt[], lash: Pt[], m: EyeColors) {
  const lid = new Path2D();
  [...fold, ...[...lash].reverse()].forEach((p, i) =>
    i ? lid.lineTo(p.x, p.y) : lid.moveTo(p.x, p.y),
  );
  lid.closePath();
  const y0 = Math.min(...fold.map((p) => p.y)),
    y1 = Math.max(...lash.map((p) => p.y));
  ctx.fillStyle = linear(ctx, { x: 0, y: y0 }, { x: 0, y: y1 }, [
    [0, tone(m.skin, 0.7)],
    [0.4, tone(m.skin, 0.86)],
    [1, tone(m.skin, 0.62)],
  ]);
  ctx.fill(lid);
}
/** The thick upper line, thickest past the middle, flicking up at the end. */
function lashes(
  ctx: Ctx,
  top: Pt[],
  { w, h, out, lashes: own = LASHES, fine = 1 }: Eye,
  m: EyeColors,
) {
  const end = top[top.length - 1];
  for (let i = 1; i < top.length; i++) {
    const part = new Path2D();
    part.moveTo(top[i - 1].x, top[i - 1].y);
    part.lineTo(top[i].x, top[i].y);
    line(
      ctx,
      part,
      m.dark,
      fine * (1.8 + 2.6 * Math.sin((i / top.length) * Math.PI * 0.86)),
    );
  }
  for (const [back, dx, dy, thick] of own) {
    const p = back ? top[top.length - 1 - back] : end;
    line(
      ctx,
      through([
        p,
        { x: p.x + dx * w * 0.55 * out, y: p.y + dy * h * 0.3 },
        { x: p.x + dx * w * out, y: p.y + dy * h },
      ]),
      m.dark,
      thick,
    );
  }
}
export function closedEye(
  ctx: Ctx,
  { at, w, h, out, bare, fine = 1 }: Eye,
  m: EyeColors,
) {
  const steps = Array.from({ length: 13 }, (_, i) => -1 + i / 6),
    lid = steps.map((u) => ({
      x: at.x + u * w * out,
      y: at.y + h * (0.12 + 0.42 * (1 - u * u)),
    }));
  wash(
    ctx,
    at.x,
    at.y + h * 0.1,
    w * 1.35,
    h * 1.1,
    tone(m.skin, 0.1, 0.35),
    tone(m.skin, 0.1, 0),
  );
  if (!bare)
    line(
      ctx,
      through(lid.map((p) => ({ x: p.x, y: p.y - h * 0.62 }))),
      tone(m.skin, 0.12, 0.6),
      1.5,
    );
  line(
    ctx,
    through(lid.map((p) => ({ x: p.x, y: p.y + 2.4 }))),
    tone(m.skin, 1, 0.6),
    1.8 * fine,
  );
  for (let i = 1; i < lid.length; i++) {
    const part = new Path2D();
    part.moveTo(lid[i - 1].x, lid[i - 1].y);
    part.lineTo(lid[i].x, lid[i].y);
    line(
      ctx,
      part,
      m.dark,
      fine * (1.8 + 1.8 * Math.sin((i / lid.length) * Math.PI)),
    );
  }
  for (const [i, dx, dy] of [
    [12, 0.34, 0.22],
    [10, 0.3, 0.38],
    [8, 0.16, 0.42],
  ])
    line(
      ctx,
      through([lid[i], { x: lid[i].x + dx * w * out, y: lid[i].y + dy * h }]),
      m.dark,
      1.9 * fine,
    );
}
export function dizzyEye(
  ctx: Ctx,
  { at, w, h, out, fine = 1 }: Eye,
  m: EyeColors,
) {
  wash(
    ctx,
    at.x,
    at.y,
    w * 1.4,
    h * 1.35,
    tone(m.skin, 0.1, 0.4),
    tone(m.skin, 0.1, 0),
  );
  dot(ctx, at.x, at.y, w * 0.98, h * 0.94, m.dark);
  dot(ctx, at.x, at.y + 0.5, w * 0.88, h * 0.84, m.gleam);
  const coil = Array.from({ length: 44 }, (_, i) => {
    const t = i / 43,
      a = t * TAU * 2.1 * out - 0.6,
      r = 0.08 + t * 0.7;
    return { x: at.x + Math.cos(a) * r * w, y: at.y + Math.sin(a) * r * h };
  });
  line(ctx, through(coil), tone(m.iris, 0.28), 2.7 * fine);
}
/** Screwed shut: an arrow pointing at the nose. */
export function squeezedEye(
  ctx: Ctx,
  { at, w, h, out }: Eye,
  ink: string,
  thick = 3.4,
) {
  const arrow = new Path2D();
  arrow.moveTo(at.x + out * w * 0.8, at.y - h * 0.55);
  arrow.lineTo(at.x - out * w * 0.6, at.y);
  arrow.lineTo(at.x + out * w * 0.8, at.y + h * 0.5);
  line(ctx, arrow, ink, thick);
}
