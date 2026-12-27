// Beaten: folded down on itself with its light out, looking up at where its
// hair was, the comb beside it.
import type { Ctx } from "../kit/brush";
import { clamp, smooth } from "../kit/color";
import { rough } from "../kit/noise";
import { blend, tones } from "../kit/solid";
import { DEG, viewAt } from "../kit/view";
import type { Field } from "../own-kit/field";
import { litIn } from "../own-kit/light";
import { paintField } from "../own-kit/march";
import { paintComb } from "./comb";
import { paintEyes } from "./eyes";
import { paintMouth } from "./mouth";
import { CHAR, COLD_TONES } from "./palette";
import { EYE } from "./shape";
import { paintStreamer } from "./streamer";

const TALL = 62,
  FOLDS = 4;
/** It folds like a concertina. */
const radius = (y: number) =>
  (72 + 17 * Math.sin(clamp(y / TALL) * Math.PI) ** 0.7) *
  (0.92 + 0.1 * Math.abs(Math.sin((y / TALL) * FOLDS * Math.PI)) ** 0.6);
const HEAP: Field = (x, y, z) =>
  Math.max(
    (Math.hypot(x, z) - radius(clamp(y, 0, TALL))) * 0.5,
    -y,
    // Its burnt top, sagged in the middle.
    (y - TALL - rough({ x: x * 0.09, y: 2, z: z * 0.09 }, 6) * 10 + 5) * 0.7,
  );
const VIEW = viewAt(0, 0, 13 * DEG);

export function paintCrumple(ctx: Ctx) {
  // Behind it, the streamer that held the comb.
  paintStreamer(ctx, [
    { x: 52, y: -16, w: 8 },
    { x: 84, y: -22, w: 9 },
    { x: 102, y: -8, w: 9 },
    { x: 122, y: 2, w: 8 },
  ]);
  const paper = tones(COLD_TONES),
    lit = litIn(VIEW);
  paintField(ctx, HEAP, VIEW, (hit) => {
    const { x, y, z } = hit.p,
      crease = rough({ x: x * 0.08, y: y * 0.14, z: z * 0.08 }, 3) - 0.5,
      valley = smooth(
        0.36,
        0.04,
        Math.abs(Math.sin((y / TALL) * FOLDS * Math.PI)),
      ),
      burnt = smooth(TALL - 13, TALL - 3, y + crease * 12);
    return blend(
      blend(
        paper(0.24 + lit(hit, HEAP).light * 0.62 + crease * 0.26),
        paper(0),
        valley * 0.5,
      ),
      [...CHAR],
      burnt,
    );
  });
  // Its face, a little squashed.
  ctx.save();
  ctx.scale(1, 0.84);
  ctx.translate(0, EYE.y - 43);
  paintEyes(ctx, 0, "woe");
  paintMouth(ctx, 0, "pout");
  ctx.restore();
  ctx.save();
  ctx.translate(112, 3);
  ctx.rotate(1.35);
  ctx.scale(0.8, 0.8);
  paintComb(ctx);
  ctx.restore();
}
