// Cragmuff's head without its features: a broad, jowly face with a small
// muzzle, ears out to the sides, and from behind the woolly back of the head.
import { alpha, tone } from "../kit/color";
import {
  blob,
  inside,
  line,
  linear,
  ribbon,
  wash,
  type Ctx,
} from "../kit/brush";
import { vec, type Pt, type View } from "../kit/view";
import { paintCoat } from "./coat";
import { paintMuzzle } from "./muzzle";
import type { Materials } from "./palette";

export interface HeadShape {
  /** Half-width, half-height, half-depth. */
  x: number;
  y: number;
  z: number;
}
/** Half the head's width as a view shows it. */
export const seenWidth = (h: HeadShape, yaw: number) =>
  Math.hypot(h.x * Math.cos(yaw), h.z * Math.sin(yaw));

/** Broad and low: full at the cheeks, narrower at the brow; from the side the muzzle comes forward. */
function faceShape(h: HeadShape, yaw: number) {
  const w = seenWidth(h, yaw),
    profile = Math.max(0, Math.sin(yaw) - 0.6) / 0.4,
    points: Pt[] = [];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2,
      s = Math.sin(a),
      c = Math.cos(a);
    const muzzle = Math.max(0, Math.cos(a - 0.42)) ** 14;
    points.push({
      x:
        profile * 9 * muzzle +
        Math.sign(c) * Math.pow(Math.abs(c), 0.86) * w * (1 + 0.09 * s),
      y: s * h.y * (s > 0 ? 0.96 : 1),
    });
  }
  return blob(points);
}
function paintEar(
  ctx: Ctx,
  view: View,
  h: HeadShape,
  side: 1 | -1,
  m: Materials,
) {
  const root = view.at(vec(side * h.x * 0.86, 0, -h.z * 0.25)),
    tip = view.at(vec(side * (h.x + 27), 0, -h.z * 0.1)),
    y = -h.y * 0.12;
  // End-on it is only a sliver in the eye of its horn.
  if (Math.abs(tip.x - root.x) < 14) return;
  const bend = { x: (root.x + tip.x) / 2, y: y - 2 };
  const ear = ribbon([
    { x: root.x, y, w: 5 },
    { x: (root.x + bend.x) / 2, y: y - 1.5, w: 8.5 },
    { ...bend, w: 9.5 },
    { x: (tip.x + bend.x) / 2, y: y + 1.5, w: 7 },
    { x: tip.x, y: y + 6, w: 0.6 },
  ]);
  ctx.fillStyle = tone(m.face, 0.5);
  ctx.fill(ear);
  line(ctx, ear, m.line, 1.8);
  if (Math.cos(view.yaw) < 0) return;
  inside(ctx, ear, () =>
    wash(ctx, bend.x, y + 2, 12, 5, alpha(m.nose, 0.85), alpha(m.nose, 0)),
  );
}

export function paintHead(ctx: Ctx, view: View, h: HeadShape, m: Materials) {
  const behind = Math.cos(view.yaw) < -0.05;
  const ears = ([1, -1] as const)
    .map((side) => ({ side, z: view.at(vec(side * h.x, 0, 0)).z }))
    .sort((a, b) => a.z - b.z);
  if (behind) {
    for (const ear of ears) paintEar(ctx, view, h, ear.side, m);
    paintCoat(
      ctx,
      view,
      {
        center: vec(0, 0, -2),
        size: vec(h.x * 0.82, h.y * 0.84, h.z * 0.8),
        lock: 24,
        rows: 6,
        sweep: 0.2,
        seed: 41,
      },
      m,
    );
    return;
  }
  // Turned, the far ear is behind its horn.
  if (Math.sin(view.yaw) < 0.1)
    for (const ear of ears) paintEar(ctx, view, h, ear.side, m);
  const shape = faceShape(h, view.yaw),
    w = seenWidth(h, view.yaw);
  ctx.fillStyle = linear(
    ctx,
    { x: -w * 0.5, y: -h.y },
    { x: w * 0.42, y: h.y },
    [
      [0, tone(m.face, 0.86)],
      [0.42, tone(m.face, 0.66)],
      [0.78, tone(m.face, 0.46)],
      [1, tone(m.face, 0.3)],
    ],
  );
  ctx.fill(shape);
  inside(ctx, shape, () => {
    // The topknot's shade on the brow, and light coming back under the jaw.
    wash(
      ctx,
      0,
      -h.y * 1.02,
      w * 0.95,
      h.y * 0.46,
      tone(m.face, 0.12, 0.6),
      tone(m.face, 0.12, 0),
    );
    wash(
      ctx,
      w * 0.35,
      h.y * 1.02,
      w * 0.7,
      9,
      tone(m.amber, 0.7, 0.35),
      tone(m.amber, 0.7, 0),
    );
    paintMuzzle(ctx, view, h, m);
  });
  line(ctx, shape, m.line, 1.6);
  if (Math.sin(view.yaw) > 0.1) paintEar(ctx, view, h, ears[1].side, m);
}
