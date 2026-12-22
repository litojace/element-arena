// Cragmuff's features, each its own piece over the head: gold eyes under
// heavy cream brows, and the mouth on the muzzle.
import { alpha, tone } from "../kit/color";
import {
  blob,
  dot,
  inside,
  line,
  linear,
  radial,
  ribbon,
  through,
  wash,
  type Ctx,
} from "../kit/brush";
import { vec, type Pt, type View } from "../kit/view";
import { seenWidth, type HeadShape } from "./head";
import { muzzleAt, noseAt } from "./muzzle";
import type { Materials } from "./palette";

export const EXPRESSIONS = [
  "idle",
  "glare",
  "wide",
  "hurt",
  "dizzy",
  "closed",
  // The later chapters' faces at rest, and their blink.
  "annoyed",
  "fierce",
  "shut",
] as const;
export type Expression = (typeof EXPRESSIONS)[number];
export const MOUTHS = [
  "pout",
  "grit",
  "roar",
  "wavy",
  "flat",
  "sneer",
  "snarl",
] as const;
export type Mouth = (typeof MOUTHS)[number];

export interface Eye extends Pt {
  /** Half-width and half-height of the opening. */
  w: number;
  h: number;
  /** Which way the nose is on screen. */
  inner: 1 | -1;
}
const EYE = { angle: 0.47, up: 1, w: 15, h: 15.5 };

/** The eyes a view shows, the far one first. */
export function eyesAt(h: HeadShape, view: View): Eye[] {
  const w = seenWidth(h, view.yaw),
    side = Math.sin(view.yaw);
  const at = (sign: 1 | -1) => {
    const a = sign * EYE.angle,
      p = view.at(vec(h.x * Math.sin(a), 0, h.z * Math.cos(a))),
      facing = Math.cos(a + view.yaw);
    return { sign, x: p.x, facing };
  };
  return [at(1), at(-1)]
    .filter((e) => e.facing > 0.22)
    .map(({ sign, x, facing }) => {
      const far = sign === 1 && side > 0.1,
        width = EYE.w * (far ? 0.42 + 0.58 * facing : 1);
      return {
        // Inside the face's outline, lash and all.
        x: Math.max(-w + width + 5, Math.min(w - width - 2.5, x)),
        y: -EYE.up,
        w: width,
        h: EYE.h,
        inner: sign === 1 ? -1 : 1,
      };
    });
}

/** How far the upper lid comes down: at the outer corner and at the nose. */
type Open = "idle" | "glare" | "wide" | "annoyed" | "fierce";
const LIDS: Record<Open, [number, number]> = {
  idle: [0.78, 0.42],
  glare: [0.5, -0.02],
  wide: [1.05, 1.0],
  annoyed: [0.5, 0.2],
  fierce: [0.66, -0.06],
};
const isOpen = (expr: Expression): expr is Open => expr in LIDS;

function paintOpenEye(
  ctx: Ctx,
  e: Eye,
  lid: [number, number],
  m: Materials,
  burns = false,
) {
  const out = -e.inner,
    outer = { x: e.x + out * e.w, y: e.y - e.h * 0.12 },
    inner = { x: e.x + e.inner * e.w * 0.96, y: e.y + e.h * 0.28 };
  const top = [
    outer,
    { x: e.x + out * e.w * 0.62, y: e.y - e.h * lid[0] },
    { x: e.x + e.inner * e.w * 0.25, y: e.y - e.h * (lid[0] + lid[1]) * 0.5 },
    inner,
  ];
  const opening = new Path2D();
  opening.moveTo(outer.x, outer.y);
  opening.bezierCurveTo(
    top[1].x,
    top[1].y - 2,
    top[2].x,
    top[2].y - 2,
    inner.x,
    inner.y,
  );
  opening.bezierCurveTo(
    e.x + e.inner * e.w * 0.7,
    e.y + e.h * 0.98,
    e.x + out * e.w * 0.72,
    e.y + e.h * 0.98,
    outer.x,
    outer.y,
  );
  opening.closePath();
  ctx.fillStyle = linear(
    ctx,
    { x: 0, y: e.y - e.h * 0.6 },
    { x: 0, y: e.y + e.h * 0.4 },
    [
      [0, "#cdb7a4"],
      [0.6, "#fff9ec"],
      [1, "#fffdf6"],
    ],
  );
  ctx.fill(opening);
  inside(ctx, opening, () => {
    const r = e.h * 0.78,
      squash = Math.min(1, e.w / EYE.w + 0.1),
      ix = e.x + e.inner * e.w * 0.12,
      iy = e.y + e.h * 0.12;
    dot(ctx, ix, iy, r * squash + 1.3, r + 1.3, m.ink);
    dot(
      ctx,
      ix,
      iy,
      r * squash,
      r,
      radial(ctx, { x: ix, y: iy + r * 0.3 }, r * 1.15, [
        [0, tone(m.iris, 1)],
        [0.45, tone(m.iris, 0.7)],
        [0.8, tone(m.iris, 0.34)],
        [1, tone(m.iris, 0)],
      ]),
    );
    if (burns) {
      // Fire in the iris, round a pupil drawn small.
      wash(
        ctx,
        ix,
        iy + r * 0.1,
        r * squash,
        r,
        alpha(m.ember[1], 0.75),
        alpha(m.ember[1], 0),
      );
      wash(
        ctx,
        ix,
        iy + r * 0.2,
        r * 0.66 * squash,
        r * 0.66,
        m.ember[2],
        alpha(m.ember[2], 0),
      );
    }
    const pupil = burns ? 0.62 : 1;
    dot(ctx, ix, iy, r * 0.4 * squash * pupil, r * 0.5 * pupil, m.ink);
    // The lid's shade over the top of the eye.
    wash(
      ctx,
      e.x,
      e.y - e.h * lid[0] * 0.75,
      e.w * 1.2,
      e.h * 0.5,
      alpha(m.ink, 0.42),
      alpha(m.ink, 0),
    );
    dot(ctx, ix - r * 0.36, iy - r * 0.3, 2.9 * squash, 2.9, "#ffffff");
    dot(
      ctx,
      ix + r * 0.4,
      iy + r * 0.42,
      1.5 * squash,
      1.5,
      "rgba(255,255,255,0.85)",
    );
  });
  const lidLine = new Path2D();
  lidLine.moveTo(outer.x + out * 3.6, outer.y - 3.4);
  lidLine.quadraticCurveTo(outer.x + out * 0.6, outer.y, outer.x, outer.y);
  lidLine.bezierCurveTo(
    top[1].x,
    top[1].y - 2,
    top[2].x,
    top[2].y - 2,
    inner.x,
    inner.y,
  );
  line(ctx, lidLine, m.ink, 3.1);
  line(
    ctx,
    through([
      { x: outer.x, y: outer.y + 1 },
      { x: e.x + out * e.w * 0.52, y: e.y + e.h * 0.68 },
      { x: e.x + e.inner * e.w * 0.42, y: e.y + e.h * 0.74 },
      inner,
    ]),
    alpha(m.ink, 0.6),
    1.2,
  );
}
function paintShutEye(ctx: Ctx, e: Eye, expr: Expression, m: Materials) {
  const { x, y, w } = e,
    n = e.inner;
  const mark = new Path2D();
  if (expr === "closed" || expr === "shut") {
    mark.moveTo(x - w * 0.95, y + 1);
    mark.quadraticCurveTo(x, y + 9, x + w * 0.95, y + 1);
  } else if (expr === "hurt") {
    mark.moveTo(x - n * w * 0.8, y - 7);
    mark.lineTo(x + n * w * 0.7, y + 1);
    mark.lineTo(x - n * w * 0.8, y + 8);
  } else {
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 4.4,
        r = 1 + (i / 40) * w * 0.82;
      const q = { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r };
      if (i) mark.lineTo(q.x, q.y);
      else mark.moveTo(q.x, q.y);
    }
  }
  line(ctx, mark, m.ink, 3);
}

/** A brow: a heavy tuft of cream wool, thick by the nose, flying out to a point. */
function paintBrow(ctx: Ctx, e: Eye, expr: Expression, m: Materials) {
  const out = -e.inner,
    k = e.w / EYE.w,
    // Down at the nose when it glares, up when it is hurt or startled.
    frown = {
      idle: 0.62,
      glare: 1,
      wide: -0.5,
      hurt: 0.3,
      dizzy: -0.35,
      closed: 0.25,
      annoyed: 0.92,
      fierce: 1.3,
      shut: 1,
    }[expr],
    y = e.y - e.h * (expr === "wide" ? 1.5 : 1.02);
  const at = (t: number, lift: number) => ({
    x: e.x + e.inner * e.w * 0.95 + out * t * e.w * 2.25,
    y: y + frown * 6.5 * (1 - t * 1.75) - lift,
  });
  const brow = ribbon([
    { ...at(0, -1), w: 1.8 },
    { ...at(0.12, 0), w: 4.6 * (0.6 + 0.4 * k) },
    { ...at(0.38, 2.4), w: 5 * (0.6 + 0.4 * k) },
    { ...at(0.66, 3), w: 3.8 },
    { ...at(0.86, 2), w: 2.2 },
    { ...at(1.02, -1), w: 0.4 },
  ]);
  ctx.save();
  ctx.translate(0.6, 2.4);
  ctx.fillStyle = tone(m.face, 0.06, 0.45);
  ctx.fill(brow);
  ctx.restore();
  const mid = at(0.4, 2);
  ctx.fillStyle = linear(
    ctx,
    { x: mid.x, y: mid.y - 6 },
    { x: mid.x, y: mid.y + 6 },
    [
      [0, tone(m.cream, 1)],
      [0.55, tone(m.cream, 0.8)],
      [1, tone(m.cream, 0.42)],
    ],
  );
  ctx.fill(brow);
  line(ctx, brow, m.line, 1.3);
  for (const d of [-1.6, 1.3])
    line(
      ctx,
      through([at(0.14, d), at(0.42, 2.4 + d), at(0.78, 2.4 + d * 0.5)]),
      tone(m.cream, 0.3, 0.55),
      0.9,
    );
}

export function paintEyes(
  ctx: Ctx,
  view: View,
  h: HeadShape,
  expr: Expression,
  m: Materials,
) {
  const eyes = eyesAt(h, view),
    w = seenWidth(h, view.yaw);
  for (const e of eyes) {
    const x = e.x - e.inner * e.w * (e.w < EYE.w * 0.8 ? 0.1 : 0.62),
      y = e.y + e.h * 1.42,
      // A blush never leaves the cheek.
      rx = Math.min(12.5, w - Math.abs(x) + 2);
    wash(
      ctx,
      x,
      y,
      rx * (e.w / EYE.w),
      7.6,
      alpha(m.blush, 0.6),
      alpha(m.blush, 0),
    );
    for (const d of e.w < EYE.w * 0.8 ? [-1.6, 1.6] : [-3.4, 0.4, 4.2])
      line(
        ctx,
        through([
          { x: x + d + 1, y: y - 2.4 },
          { x: x + d - 1, y: y + 1.6 },
        ]),
        alpha("#ffd9c8", 0.75),
        1.1,
      );
  }
  for (const e of eyes) {
    if (isOpen(expr)) paintOpenEye(ctx, e, LIDS[expr], m, expr === "fierce");
    else paintShutEye(ctx, e, expr, m);
    paintBrow(ctx, e, expr, m);
  }
}

/** The lip lifted off the teeth at the bared corners, held shut between them. */
function paintSnarl(
  ctx: Ctx,
  X: (u: number) => number,
  y: number,
  bared: number[],
  side: number,
  m: Materials,
) {
  for (const way of bared) {
    const gap = blob([
      { x: X(way * 0.24), y: y + 0.6 },
      { x: X(way * 0.72), y: y - 2.6 },
      { x: X(way * 1.16), y: y + 2.4 },
      { x: X(way * 1.1), y: y + 6.6 },
      { x: X(way * 0.7), y: y + 4 },
    ]);
    ctx.fillStyle = "#fff6e6";
    ctx.fill(gap);
    inside(ctx, gap, () =>
      line(
        ctx,
        through([
          { x: X(way * 0.72), y: y - 4 },
          { x: X(way * 0.74), y: y + 7 },
        ]),
        alpha(m.ink, 0.6),
        1.1,
      ),
    );
    line(ctx, gap, m.ink, 2);
  }
  // A corner that is not bared turns hard down.
  const lip = through([
    { x: X(-0.36), y: y + 0.8 },
    { x: X(0), y: y - 0.4 },
    ...(bared.length > 1
      ? [{ x: X(0.36), y: y + 0.8 }]
      : [
          { x: X(0.6 - 0.2 * side), y: y + 0.2 },
          { x: X(0.98 - 0.45 * side), y: y + 4.4 - 3 * side },
        ]),
  ]);
  line(ctx, lip, m.ink, 2.3);
}

export function paintMouth(
  ctx: Ctx,
  view: View,
  h: HeadShape,
  mouth: Mouth,
  m: Materials,
) {
  const at = muzzleAt(h, view),
    side = Math.sin(view.yaw),
    x = at.x + side * 0.5,
    y = at.y + at.ry * 0.32,
    nose = noseAt(at, view),
    half = 11.5 - 3.1 * side,
    // Turned away, the far half of the mouth is shorter.
    X = (u: number) => x + u * (u > 0 ? half * (1 - 0.72 * side) : half);
  const mark = new Path2D();
  const philtrum = through([
    { x: nose.x - side * 2, y: nose.y + nose.foot + 0.8 },
    { x: x + side * 1.5, y: y - 1 },
  ]);
  if (mouth === "roar") {
    const open = blob([
      { x: X(-1), y: y - 3 },
      { x: X(0), y: y - 4.5 },
      { x: X(1), y: y - 3 },
      { x: X(0.9), y: y + 7 },
      { x: X(0), y: y + 11 },
      { x: X(-0.9), y: y + 7 },
    ]);
    ctx.fillStyle = "#5a1f1c";
    ctx.fill(open);
    inside(ctx, open, () => {
      dot(ctx, X(0), y + 9, 7, 5, "#e88478");
      ctx.fillStyle = "#fff6e6";
      ctx.fillRect(X(-0.7), y - 5, X(0.7) - X(-0.7), 4.6);
    });
    line(ctx, open, m.ink, 2.2);
    return;
  }
  line(ctx, philtrum, alpha(m.ink, 0.7), 1.3);
  if (mouth === "grit") {
    const teeth = blob([
      { x: X(-1.05), y: y - 1 },
      { x: X(0), y: y - 2.6 },
      { x: X(1.05), y: y - 1 },
      { x: X(1), y: y + 5 },
      { x: X(0), y: y + 4 },
      { x: X(-1), y: y + 5 },
    ]);
    ctx.fillStyle = "#fff6e6";
    ctx.fill(teeth);
    inside(ctx, teeth, () => {
      for (const u of [-0.5, 0, 0.5])
        line(
          ctx,
          through([
            { x: X(u), y: y - 4 },
            { x: X(u), y: y + 6 },
          ]),
          alpha(m.ink, 0.6),
          1.1,
        );
      line(
        ctx,
        through([
          { x: X(-1.2), y: y + 1.4 },
          { x: X(1.2), y: y + 1.4 },
        ]),
        alpha(m.ink, 0.6),
        1.1,
      );
    });
    line(ctx, teeth, m.ink, 2);
    return;
  }
  if (mouth === "sneer" || mouth === "snarl") {
    // One corner bares its tooth, then both; in profile the far one is hidden.
    const bared = mouth === "snarl" && side < 0.9 ? [-1, 1] : [-1];
    paintSnarl(ctx, X, y, bared, side, m);
    return;
  }
  if (mouth === "pout") {
    mark.moveTo(X(-1), y + 3.6);
    mark.quadraticCurveTo(X(-0.5), y - 1.6, X(0), y - 0.6);
    mark.quadraticCurveTo(X(0.5), y - 1.6, X(1), y + 3.6);
  } else if (mouth === "wavy") {
    mark.moveTo(X(-1), y + 1);
    mark.quadraticCurveTo(X(-0.7), y - 3, X(-0.35), y + 0.6);
    mark.quadraticCurveTo(X(0), y + 4, X(0.35), y + 0.6);
    mark.quadraticCurveTo(X(0.7), y - 3, X(1), y + 1);
  } else {
    mark.moveTo(X(-0.8), y + 1);
    mark.lineTo(X(0.8), y + 1);
  }
  line(ctx, mark, m.ink, 2.3);
}
