// A ram's muzzle: the broad bridge that comes down between the eyes, the
// mound it ends in, a wide nose with open nostrils, and the chin under the
// mouth. It is part of the head's piece; the mouth is its own (face.ts).
import { alpha, tone } from "../kit/color";
import {
  blob,
  dot,
  line,
  linear,
  ribbon,
  through,
  wash,
  type Ctx,
} from "../kit/brush";
import { vec, type View } from "../kit/view";
import type { HeadShape } from "./head";
import type { Materials } from "./palette";

/** The muzzle's middle and size in a view. */
export function muzzleAt(h: HeadShape, view: View) {
  const side = Math.abs(Math.sin(view.yaw)),
    tip = view.at(vec(0, 0, h.z * 0.93));
  return {
    x: tip.x - side ** 4 * 1.5,
    y: h.y * 0.5,
    rx: 28 - 13 * side,
    ry: 17,
  };
}
type Muzzle = ReturnType<typeof muzzleAt>;

/** The nose's middle, its half-width and where it ends. */
export function noseAt({ x, y, ry }: Muzzle, view: View) {
  const side = Math.sin(view.yaw);
  return {
    x: x + side * 5,
    y: y - ry * 0.52,
    half: 11 - 5.6 * side,
    foot: 5.5,
  };
}

export function paintMuzzle(ctx: Ctx, view: View, h: HeadShape, m: Materials) {
  const at = muzzleAt(h, view);
  paintBridge(ctx, view, h, at, m);
  paintMound(ctx, at, m);
  paintNose(ctx, view, at, m);
}

/** Bone under short hair: lit along its top, its sides falling into shade. */
function paintBridge(
  ctx: Ctx,
  view: View,
  h: HeadShape,
  at: Muzzle,
  m: Materials,
) {
  const top = { x: view.at(vec(0, 0, h.z * 0.98)).x * 0.94, y: -h.y * 0.42 },
    k = at.rx / 27.5;
  const strip = (wide: number) =>
    ribbon([
      { x: top.x, y: top.y, w: 5 * wide * k },
      { x: (top.x + at.x) / 2, y: -h.y * 0.12, w: 8.5 * wide * k },
      { x: at.x, y: at.y - at.ry * 0.55, w: 15 * wide * k },
    ]);
  ctx.fillStyle = tone(m.face, 0.22, 0.3);
  ctx.fill(strip(1.28));
  ctx.fillStyle = linear(ctx, top, { x: at.x, y: at.y }, [
    [0, tone(m.face, 0.7, 0)],
    [0.4, tone(m.face, 0.94, 0.85)],
    [1, tone(m.face, 1, 1)],
  ]);
  ctx.fill(strip(1));
}

function paintMound(ctx: Ctx, { x, y, rx, ry }: Muzzle, m: Materials) {
  // Its own shade on the jaw, then the mound, turning under at its foot.
  wash(
    ctx,
    x + 2,
    y + ry * 0.72,
    rx * 1.14,
    ry * 0.86,
    tone(m.face, 0.1, 0.62),
    tone(m.face, 0.1, 0),
  );
  dot(
    ctx,
    x,
    y,
    rx,
    ry,
    linear(
      ctx,
      { x: x - rx * 0.4, y: y - ry },
      { x: x + rx * 0.4, y: y + ry },
      [
        [0, tone(m.face, 1)],
        [0.5, tone(m.face, 0.92)],
        [0.8, tone(m.face, 0.74)],
        [1, tone(m.face, 0.5)],
      ],
    ),
  );
  // The chin, catching the light under the mouth.
  wash(
    ctx,
    x - rx * 0.06,
    y + ry * 0.8,
    rx * 0.42,
    ry * 0.24,
    tone(m.face, 1, 0.85),
    tone(m.face, 1, 0),
  );
}

function paintNose(ctx: Ctx, view: View, at: Muzzle, m: Materials) {
  const { x, y, half: w, foot } = noseAt(at, view),
    side = Math.sin(view.yaw);
  const pad = blob([
    { x: x - w * 0.5, y: y - 4.8 },
    { x, y: y - 3.9 },
    { x: x + w * 0.5, y: y - 4.8 },
    { x: x + w, y: y - 1.4 },
    { x: x + w * 0.78, y: y + 2.6 },
    { x: x + w * 0.24, y: y + 3.2 },
    { x, y: y + foot },
    { x: x - w * 0.24, y: y + 3.2 },
    { x: x - w * 0.78, y: y + 2.6 },
    { x: x - w, y: y - 1.4 },
  ]);
  ctx.fillStyle = linear(ctx, { x, y: y - 5 }, { x, y: y + foot }, [
    [0, m.nose],
    [0.6, tone(m.face, 0.42)],
    [1, tone(m.face, 0.26)],
  ]);
  ctx.fill(pad);
  line(ctx, pad, alpha(m.ink, 0.72), 1.1);
  // Open nostrils, flaring out and up; turned away, the far one closes.
  for (const way of [-1, 1]) {
    const open = way > 0 ? 1 - 0.55 * side : 1;
    ctx.save();
    ctx.translate(x + way * w * 0.6, y + 0.1);
    ctx.rotate(way * -0.42);
    dot(ctx, 0, 0, w * 0.27 * open, 1.9, m.ink);
    ctx.restore();
  }
  line(
    ctx,
    through([
      { x: x - w * 0.62, y: y - 3.3 },
      { x: x - w * 0.3, y: y - 3.7 },
    ]),
    "rgba(255,244,232,0.9)",
    1.5,
  );
}
