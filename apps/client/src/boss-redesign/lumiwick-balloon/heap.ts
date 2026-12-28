// Beaten: the air has gone out of it. It lies in a soft heap, cap askew, its
// brazier cold beside it, looking at the skewer somebody ate from.
import { softOval } from "../kit/shade";
import { dot, line, through, type Ctx } from "../kit/brush";
import { clamp, smooth } from "../kit/color";
import { rough } from "../kit/noise";
import { blend, tones } from "../kit/solid";
import { DEG, viewAt } from "../kit/view";
import type { Field } from "../own-kit/field";
import { added, litIn } from "../own-kit/light";
import { paintField } from "../own-kit/march";
import { paintBowl, paintCoals } from "./brazier";
import { KNOB, paintCap, paintPennant } from "./cap";
import { paintEyes } from "./eyes";
import { paintMouth } from "./mouth";
import { CREAM_TONES, LINE, RED_TONES } from "./palette";
import { EYE, FACE_HALF, GORES, goreAt } from "./shape";
import { paintStreamer } from "./streamer";

const WIDE = 128,
  DEEP = 66,
  TALL = 80;
/** Where its cap has slid to: its gores run down from there. */
const CROWN = { x: 26, z: -10 };
const around = (x: number, z: number) =>
  Math.atan2((x - CROWN.x) / WIDE, (z - CROWN.z) / DEEP);
/** Its paper lies in folds that run down from its cap and spread at the floor. */
function foldAt(x: number, y: number, z: number) {
  const a = around(x, z),
    low = smooth(0.95, 0.1, y / TALL);
  return (
    (5.2 * Math.sin(a * 13 + y * 0.03) + 2.6 * Math.sin(a * 23 + 1.3)) * low +
    7 * (rough({ x: x * 0.03, y: y * 0.03, z: z * 0.03 }, 8) - 0.5)
  );
}
/** A soft mound, wider at the floor: how far a point is from its folds. */
const HEAP: Field = (x, y, z) => {
  const spread = 1 + 0.12 * smooth(26, 0, y),
    [w, t, d] = [WIDE * spread, TALL, DEEP * spread],
    out = Math.hypot(x / w, y / t, z / d),
    steep = Math.hypot(x / w ** 2, y / t ** 2, z / d ** 2) || 1e-6;
  return Math.max(((out * (out - 1)) / steep - foldAt(x, y, z)) * 0.6, -y);
};
const VIEW = viewAt(0, 0, 13 * DEG);

/** Fallen in on itself, more of its stripes show round its face. */
const CREASED = 1.6;
/** How far to our left of its cap its face has slid. */
const FACED = 0.42;
const stripeAt = (a: number) => goreAt((a + FACED) * CREASED);
const RED = tones(RED_TONES),
  CREAM = tones(CREAM_TONES);
function paintPaper(ctx: Ctx) {
  const litBy = litIn(VIEW);
  paintField(
    ctx,
    HEAP,
    VIEW,
    (hit) => {
      const { x, y, z } = hit.p,
        lit = litBy(hit, HEAP),
        crease = rough({ x: x * 0.08, y: y * 0.1, z: z * 0.08 }, 3) - 0.5,
        { turn, gore, off } = stripeAt(around(x, z)),
        inFace = Math.abs(turn) < FACE_HALF,
        cream = inFace || gore % 2 !== 0,
        // No fire lights it from below any more.
        c = (cream ? CREAM : RED)(
          0.1 +
            lit.light * 0.72 +
            crease * 0.16 +
            clamp(foldAt(x, y, z) / 9, -1, 1) * 0.2,
        ),
        seam = inFace && Math.abs(turn) < 1 ? 1 : 0.5 - Math.abs(off),
        wide = Math.hypot(x - CROWN.x, z - CROWN.z) / GORES;
      return added(
        blend(c, [122, 36, 20], smooth(2.4, 0.4, seam * wide * 6) * 0.45),
        [255, 236, 200],
        clamp(lit.glint) ** 16 * 0.16,
      );
    },
    { feel: 1.1 },
  );
}
/** All that is left on the skewer: a bite, and the crumbs of the rest. */
function paintLeftover(ctx: Ctx) {
  const skewer = through([
    { x: -18, y: 0 },
    { x: 78, y: -13 },
  ]);
  line(ctx, skewer, LINE, 7.6);
  line(ctx, skewer, "#8a4a1c", 3.6);
  const bite = new Path2D();
  bite.moveTo(-22, -9);
  bite.quadraticCurveTo(-13, -17, -4, -11);
  bite.quadraticCurveTo(-1, -5, -6, -3);
  bite.quadraticCurveTo(1, 1, -5, 5);
  bite.quadraticCurveTo(-3, 11, -13, 11);
  bite.quadraticCurveTo(-26, 10, -22, -9);
  bite.closePath();
  line(ctx, bite, LINE, 4.2);
  ctx.fillStyle = "#fff4e2";
  ctx.fill(bite);
  ctx.save();
  ctx.clip(bite);
  dot(ctx, -22, 8, 14, 9, "#e59b3c");
  dot(ctx, -24, 11, 11, 7, "#a85a24");
  ctx.restore();
}
/** Its face lies a little squashed on the front of the heap. */
const FACE = { x: -20, y: -36, wide: 0.86, tall: 0.74 };
/** Its brazier stands beside it, on its foot: the middle of its rim. */
export const FALLEN = { x: -142, y: -42, size: 0.84 };
/** The dark where it touches the floor: under the bowl's foot, along the hem. */
const TOUCHES = [
  { x: FALLEN.x, y: -3, w: 78, h: 20 },
  { x: 2, y: 14, w: 330, h: 40 },
];
export function paintTouches(ctx: Ctx) {
  for (const { x, y, w, h } of TOUCHES) {
    ctx.save();
    ctx.translate(x, y);
    softOval("touch", "#1a0c0c", w, h, 1, 0.6, 0.35).paint(ctx);
    ctx.restore();
  }
}
export function paintHeap(ctx: Ctx) {
  // Behind it, the brazier, and the ribbon that trailed.
  ctx.save();
  ctx.translate(FALLEN.x, FALLEN.y);
  ctx.scale(FALLEN.size, FALLEN.size);
  paintCoals(ctx);
  paintBowl(ctx);
  ctx.restore();
  paintPaper(ctx);
  ctx.save();
  ctx.translate(CROWN.x + 12, -TALL + 1);
  ctx.rotate(0.3);
  ctx.save();
  ctx.translate(0, -KNOB);
  ctx.rotate(0.5);
  paintPennant(ctx, 1);
  ctx.restore();
  paintCap(ctx);
  ctx.restore();
  ctx.save();
  ctx.translate(FACE.x, FACE.y);
  ctx.scale(FACE.wide, FACE.tall);
  ctx.translate(0, EYE.y);
  paintEyes(ctx, 0, "woe");
  paintMouth(ctx, 0, "pout");
  ctx.restore();
  paintStreamer(
    ctx,
    [
      { x: 112, y: -18, w: 8 },
      { x: 134, y: -20, w: 9 },
      { x: 146, y: -4, w: 9 },
      { x: 126, y: 8, w: 8 },
    ],
    { start: "round", end: "round" },
  );
  ctx.save();
  ctx.translate(74, 16);
  paintLeftover(ctx);
  ctx.restore();
}
