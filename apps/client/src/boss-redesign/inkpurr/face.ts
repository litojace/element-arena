// Inkpurr's features, each its own piece: gold half-shut eyes with a winged
// liner and the gem between them, and the grin that shows its fangs.
import { alpha, tone } from "../kit/color";
import {
  blob,
  dot,
  inside,
  line,
  linear,
  radial,
  through,
  wash,
  type Ctx,
} from "../kit/brush";
import { DEG, faceViewAt, vec, type Pt } from "../kit/view";
import type { Materials } from "./palette";

export const EXPRESSIONS = [
  "idle",
  "glare",
  "wide",
  "hurt",
  "dizzy",
  "closed",
  "annoyed",
  "feral",
] as const;
export type Expression = (typeof EXPRESSIONS)[number];
export const MOUTHS = [
  "smirk",
  "grin",
  "o",
  "wavy",
  "flat",
  "sneer",
  "hiss",
] as const;
export type Mouth = (typeof MOUTHS)[number];

/** How a design's face is set on its head. */
export interface FaceShape {
  /** The head's radius at the eyes. */
  radius: number;
  /** Heights on screen from the body's middle. */
  eyes: number;
  gem: number;
  mouth: number;
  /** How wide it grins, against a plain smile. */
  grin: number;
  /** Half an eye's width and height, and how far apart (radians). */
  eye: { w: number; h: number; apart: number };
}
/** The face turns less than the body, so both eyes stay with us longer. */
const YAWS = [0, 34, 64].map((d) => d * DEG);
export interface Eye extends Pt {
  w: number;
  h: number;
  inner: 1 | -1;
}
const across = (f: FaceShape, view: number, angle: number) =>
  faceViewAt(YAWS[view]).at(
    vec(f.radius * Math.sin(angle), 0, f.radius * Math.cos(angle)),
  ).x;

export function eyesAt(f: FaceShape, view: number): Eye[] {
  return ([1, -1] as const)
    .map((sign) => ({ sign, a: sign * f.eye.apart }))
    .filter(({ a }) => Math.cos(a + YAWS[view]) > 0.24)
    .map(({ sign, a }) => {
      const facing = Math.cos(a + YAWS[view]),
        w = f.eye.w * Math.min(1, 0.36 + 0.72 * facing),
        lim = f.radius - w - 7;
      return {
        x: Math.max(-lim, Math.min(lim, across(f, view, a))),
        y: f.eyes,
        w,
        h: f.eye.h,
        inner: sign === 1 ? -1 : 1,
      };
    });
}
export const gemAt = (f: FaceShape, view: number): Pt => ({
  x: across(f, view, 0) * 0.94,
  y: f.gem,
});
export const mouthAt = (f: FaceShape, view: number): Pt => ({
  x: across(f, view, 0) * 0.86,
  y: f.mouth,
});

/** The upper lid of an open eye. */
interface Lid {
  /** How far it lifts at the outer corner and by the nose. */
  out: number;
  in: number;
  /** How high each corner of the eye sits. */
  corners: [outer: number, inner: number];
  /** The pupil's width against its height: a cat's narrows as it angers. */
  slit: number;
  /** The iris lit from behind. */
  lit?: boolean;
}
type OpenEye = "idle" | "glare" | "wide" | "annoyed" | "feral";
const LIDS: Record<OpenEye, Lid> = {
  // Half shut and pleased with itself.
  idle: { out: 0.42, in: 0.5, corners: [-0.4, 0.22], slit: 0.45 },
  glare: { out: 0.52, in: 0.02, corners: [-0.56, 0.42], slit: 0.45 },
  wide: { out: 1.2, in: 1.25, corners: [-0.3, 0.2], slit: 0.45 },
  // The lids come down flat towards the nose.
  annoyed: { out: 0.4, in: 0.12, corners: [-0.5, 0.36], slit: 0.27 },
  // Wide open under a hard slant, the pupils only slits.
  feral: { out: 0.86, in: 0.1, corners: [-0.72, 0.5], slit: 0.15, lit: true },
};
const isOpen = (expr: Expression): expr is OpenEye => expr in LIDS;
function paintOpenEye(
  ctx: Ctx,
  e: Eye,
  { out: lidOut, in: lidIn, corners, slit, lit }: Lid,
  m: Materials,
) {
  const out = -e.inner,
    P = (u: number, v: number) => ({
      x: e.x + out * u * e.w,
      y: e.y + v * e.h,
    });
  const outer = P(1, corners[0]),
    inner = P(-1, corners[1]),
    a = P(0.5, corners[0] - lidOut * 0.72),
    b = P(-0.42, -0.2 - lidIn * 0.86);
  const opening = new Path2D();
  opening.moveTo(outer.x, outer.y);
  opening.bezierCurveTo(a.x, a.y, b.x, b.y, inner.x, inner.y);
  const c = P(-0.5, 1.18),
    d = P(0.72, 1.02);
  opening.bezierCurveTo(c.x, c.y, d.x, d.y, outer.x, outer.y);
  opening.closePath();
  // A lid of warm light over the eye.
  wash(
    ctx,
    e.x,
    e.y - e.h * 0.55,
    e.w * 1.3,
    e.h * 1.05,
    alpha(m.warm, 0.34),
    alpha(m.warm, 0),
  );
  ctx.fillStyle = linear(ctx, P(0, -0.9), P(0, 0.9), [
    [0, tone(m.gold, lit ? 0.45 : 0.2)],
    [0.42, tone(m.gold, lit ? 0.85 : 0.6)],
    [1, tone(m.gold, 1)],
  ]);
  ctx.fill(opening);
  inside(ctx, opening, () => {
    const ix = e.x + e.inner * e.w * 0.08,
      iy = e.y + e.h * 0.08,
      r = e.h * 0.86,
      k = Math.min(1, e.w / 17);
    dot(ctx, ix, iy, r * k, r, tone(m.gold, 0.2));
    dot(
      ctx,
      ix,
      iy,
      (r - 1.6) * k,
      r - 1.6,
      radial(ctx, { x: ix, y: iy + r * 0.35 }, r * 1.2, [
        [0, tone(m.gold, 1)],
        [0.5, tone(m.gold, lit ? 0.88 : 0.66)],
        [1, tone(m.gold, lit ? 0.52 : 0.3)],
      ]),
    );
    const tall = r * (lit ? 0.84 : 0.66);
    dot(ctx, ix, iy, tall * slit * k, tall, m.dark);
    dot(ctx, ix - r * 0.38 * k, iy - r * 0.32, 3.1 * k, 3.1, "#ffffff");
    dot(
      ctx,
      ix + r * 0.42 * k,
      iy + r * 0.36,
      1.6 * k,
      1.6,
      "rgba(255,255,255,0.9)",
    );
  });
  // The liner: thick over the lid, flying out to a wing.
  const wing = P(1.44, corners[0] - 0.62),
    under = P(0.98, -0.2);
  const liner = new Path2D();
  liner.moveTo(inner.x + e.inner * 2.5, inner.y + 1.6);
  liner.bezierCurveTo(b.x, b.y - 0.6, a.x, a.y - 0.6, outer.x, outer.y);
  liner.lineTo(wing.x, wing.y);
  liner.quadraticCurveTo(P(0.86, corners[0] - 0.44).x, a.y - 1, a.x, a.y - 3);
  liner.bezierCurveTo(
    P(0.05, -0.9 - lidIn * 0.2).x,
    a.y - 1.4 + (b.y - a.y) * 0.3,
    b.x,
    b.y - 3,
    inner.x + e.inner * 2.5,
    inner.y + 1.6,
  );
  ctx.fillStyle = m.dark;
  ctx.fill(liner);
  line(ctx, liner, m.dark, 1.6);
  line(
    ctx,
    through([outer, under, P(0.5, 0.62), P(-0.3, 0.74), inner]),
    alpha(m.dark, 0.85),
    1.7,
  );
}
function paintShutEye(ctx: Ctx, e: Eye, expr: Expression, m: Materials) {
  const out = -e.inner,
    P = (u: number, v: number) => ({
      x: e.x + out * u * e.w,
      y: e.y + v * e.h,
    });
  const mark = new Path2D();
  const go = (p: Pt, first = false) =>
    first ? mark.moveTo(p.x, p.y) : mark.lineTo(p.x, p.y);
  if (expr === "closed") {
    go(P(1.15, -0.35), true);
    const c = P(0.1, 1.15),
      d = P(-0.95, 0.1);
    mark.quadraticCurveTo(c.x, c.y, d.x, d.y);
  } else if (expr === "hurt") {
    go(P(0.9, -0.7), true);
    go(P(-0.75, 0.05));
    go(P(0.9, 0.75));
  } else
    for (let i = 0; i <= 44; i++) {
      const a = (i / 44) * Math.PI * 4.6,
        r = 1.5 + (i / 44) * e.h * 0.95;
      go({ x: e.x + Math.cos(a) * r, y: e.y + Math.sin(a) * r }, i === 0);
    }
  // Gold with a dark edge: a dark line would be lost on dark ink.
  line(ctx, mark, m.dark, 6.4);
  line(ctx, mark, tone(m.gold, 0.8), 2.9);
}

/** The brow gem: a long lozenge of gold in four cuts. */
export function paintGem(ctx: Ctx, at: Pt, narrow: number, m: Materials) {
  const w = 8.4 * narrow,
    h = 13.5;
  wash(ctx, at.x, at.y, 20 * narrow, 21, alpha(m.warm, 0.42), alpha(m.warm, 0));
  const tips = [
    { x: at.x, y: at.y - h },
    { x: at.x + w, y: at.y - 1 },
    { x: at.x, y: at.y + h },
    { x: at.x - w, y: at.y - 1 },
  ];
  const edge = new Path2D();
  tips.forEach((p, i) => (i ? edge.lineTo(p.x, p.y) : edge.moveTo(p.x, p.y)));
  edge.closePath();
  // One line round it and one rim: finer ones break into dots at game size.
  line(ctx, edge, m.dark, 6);
  const heart = { x: at.x - w * 0.12, y: at.y - 2.5 },
    lights = [0.62, 0.14, 0.42, 0.98];
  tips.forEach((p, i) => {
    const q = tips[(i + 1) % 4];
    ctx.fillStyle = tone(m.gold, lights[i]);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(q.x, q.y);
    ctx.lineTo(heart.x, heart.y);
    ctx.fill();
  });
  line(ctx, edge, tone(m.gold, 0.74), 1.8 + 0.9 * narrow);
  dot(ctx, at.x - w * 0.32, at.y - h * 0.34, 1.3, 2, "#ffffff", 0.4);
}

export function paintEyes(
  ctx: Ctx,
  f: FaceShape,
  view: number,
  expr: Expression,
  m: Materials,
) {
  const eyes = eyesAt(f, view);
  for (const e of eyes) {
    const x = e.x - e.inner * e.w * 0.55,
      y = e.y + e.h * 1.62,
      rx = Math.min(15, f.radius - Math.abs(x) - 1) * Math.min(1, e.w / 17);
    wash(ctx, x, y, rx, 8.5, alpha(m.blush, 0.62), alpha(m.blush, 0));
    for (const d of rx > 9 ? [-5, -0.5, 4] : [-1.6, 2])
      line(
        ctx,
        through([
          { x: x + d + 1.2, y: y - 2.8 },
          { x: x + d - 1.2, y: y + 2 },
        ]),
        alpha("#ffd0e4", 0.7),
        1.3,
      );
  }
  for (const e of eyes)
    if (isOpen(expr)) paintOpenEye(ctx, e, LIDS[expr], m);
    else paintShutEye(ctx, e, expr, m);
  paintGem(ctx, gemAt(f, view), [1, 0.86, 0.5][view], m);
}

/** Ink-dark lips with a lit edge, so a shut line reads on ink. */
function lip(ctx: Ctx, points: Pt[], m: Materials, width = 2) {
  const mark = through(points);
  line(ctx, mark, m.dark, width + 3);
  line(ctx, mark, alpha(m.bright, 0.95), width);
}
function paintFang(ctx: Ctx, at: Pt, half: number, long: number, m: Materials) {
  const fang = new Path2D();
  fang.moveTo(at.x - half, at.y);
  fang.lineTo(at.x + half, at.y);
  fang.lineTo(at.x, at.y + long);
  fang.closePath();
  ctx.fillStyle = "#fffaf0";
  ctx.fill(fang);
  line(ctx, fang, m.dark, 1.1);
}
/** Shut and turned down, but for the one corner lifted off its fang. */
function paintSneer(
  ctx: Ctx,
  X: (u: number) => number,
  y: number,
  m: Materials,
) {
  paintFang(ctx, { x: X(-0.55), y: y + 0.6 }, 3.6, 10, m);
  lip(
    ctx,
    [
      { x: X(-1.05), y: y - 3.4 },
      { x: X(-0.55), y: y + 0.4 },
      { x: X(0), y: y - 0.2 },
      { x: X(0.6), y: y + 1.2 },
      { x: X(1.02), y: y + 6 },
    ],
    m,
    2.7,
  );
}
/** A cat's hiss: the lips drawn up in the middle, all four fangs out. */
function paintHiss(
  ctx: Ctx,
  X: (u: number) => number,
  y: number,
  far: number,
  profile: boolean,
  m: Materials,
) {
  const deep = 19,
    open = blob([
      { x: X(-0.98), y: y + 1.5 },
      { x: X(-0.55), y: y - 2.6 },
      { x: X(0), y: y - 0.6 },
      { x: X(0.55), y: y - 2.6 },
      { x: X(0.98), y: y + 1.5 },
      { x: X(0.78), y: y + deep * 0.78 },
      { x: X(0), y: y + deep },
      { x: X(-0.78), y: y + deep * 0.78 },
    ]);
  ctx.fillStyle = m.mouth;
  ctx.fill(open);
  inside(ctx, open, () => {
    dot(ctx, X(0), y + deep * 0.86, 9 * (0.5 + 0.5 * far), 6.4, m.tongue);
    for (const u of profile ? [-0.5] : [-0.52, 0.52]) {
      paintFang(ctx, { x: X(u), y: y - 2.4 }, 3, 10.4, m);
      paintFang(ctx, { x: X(u * 0.8), y: y + deep }, 2.2, -6, m);
    }
  });
  line(ctx, open, m.dark, 2.6);
}

export function paintMouth(
  ctx: Ctx,
  f: FaceShape,
  view: number,
  mouth: Mouth,
  m: Materials,
) {
  const { x, y } = mouthAt(f, view),
    far = [1, 0.66, 0.34][view],
    size = f.grin * (mouth === "grin" ? 1.28 : 1),
    X = (u: number) => x + u * 15.5 * size * (u > 0 ? far : 1);
  // The nose: a small soft triangle, lit on top.
  const nose = blob([
    { x: X(-0.24), y: y - 8.6 },
    { x: X(0), y: y - 9.4 },
    { x: X(0.24), y: y - 8.6 },
    { x: X(0), y: y - 4 },
  ]);
  ctx.fillStyle = m.dark;
  ctx.fill(nose);
  line(ctx, nose, m.dark, 1.6);
  line(
    ctx,
    through([
      { x: X(-0.13), y: y - 8.4 },
      { x: X(0.02), y: y - 8.8 },
    ]),
    alpha(m.bright, 0.9),
    1.4,
  );
  if (mouth === "sneer") {
    paintSneer(ctx, X, y, m);
    return;
  }
  if (mouth === "hiss") {
    paintHiss(ctx, X, y, far, view === 2, m);
    return;
  }
  if (mouth === "smirk" || mouth === "grin" || mouth === "o") {
    const deep = mouth === "o" ? 13 : 13.5 * Math.sqrt(size),
      open = new Path2D();
    if (mouth === "o") {
      open.ellipse(
        X(0),
        y + 5.5,
        6.6 * (0.55 + 0.45 * far),
        7.6,
        0,
        0,
        Math.PI * 2,
      );
    } else {
      open.moveTo(X(-1), y - 1.5);
      open.quadraticCurveTo(X(-0.45), y + 2.6, X(0), y - 0.5);
      open.quadraticCurveTo(X(0.45), y + 2.6, X(1), y - 1.5);
      open.bezierCurveTo(
        X(0.82),
        y + deep * 0.86,
        X(0.36),
        y + deep,
        X(0),
        y + deep,
      );
      open.bezierCurveTo(
        X(-0.36),
        y + deep,
        X(-0.82),
        y + deep * 0.86,
        X(-1),
        y - 1.5,
      );
      open.closePath();
    }
    ctx.fillStyle = m.mouth;
    ctx.fill(open);
    inside(ctx, open, () => {
      dot(
        ctx,
        X(0),
        y + deep * 1.02,
        8.6 * size * (0.5 + 0.5 * far),
        deep * 0.46,
        m.tongue,
      );
      if (mouth === "o") return;
      ctx.fillStyle = "#fffaf0";
      for (const u of view === 2 ? [-0.5] : [-0.56, 0.56]) {
        ctx.beginPath();
        ctx.moveTo(X(u - 0.19), y - 1);
        ctx.lineTo(X(u + 0.19), y - 1);
        ctx.lineTo(X(u), y + 7.4 * size);
        ctx.fill();
      }
    });
    line(ctx, open, m.dark, 2.6);
    if (mouth === "o") return;
    // The corners curl up into the cheeks.
    line(
      ctx,
      through([
        { x: X(-1), y: y - 1.5 },
        { x: X(-1.16), y: y - 3 },
        { x: X(-1.2), y: y - 5.2 },
      ]),
      m.dark,
      2.6,
    );
    line(
      ctx,
      through([
        { x: X(1), y: y - 1.5 },
        { x: X(1.16), y: y - 3 },
        { x: X(1.2), y: y - 5.2 },
      ]),
      m.dark,
      2.6,
    );
    return;
  }
  lip(
    ctx,
    mouth === "wavy"
      ? [-1, -0.7, -0.35, 0, 0.35, 0.7, 1].map((u, i) => ({
          x: X(u * 0.8),
          y: y + 3 + (i % 2 ? 3 : -2),
        }))
      : [
          { x: X(-0.55), y: y + 2.5 },
          { x: X(0), y: y + 3.4 },
          { x: X(0.55), y: y + 2.5 },
        ],
    m,
  );
}
