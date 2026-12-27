// A twin's bell: clear jelly with lightning in it, a wet glint, a scalloped hem.
import type { Ctx } from "../kit/brush";
import { clamp, rgb, smooth, type Paint, type Rgb } from "../kit/color";
import { rough } from "../kit/noise";
import type { Vec } from "../kit/view";
import type { Pre } from "../twins/shape";
import { finished, lightIn, metal, type Lit } from "./light";
import { paintField } from "./march";
import { GOLD, INKS, type Mood } from "./palette";
import { bellField, FRONT, overHem, standing } from "./shape";

function jellyAt(pre: Pre, mood: Mood, lit: Lit): Rgb {
  const tone = INKS[pre].jelly[mood];
  return finished(
    tone,
    { ...lit, light: 0.16 + lit.light * 0.78 },
    { soft: 0.45, hard: 0.85, rim: tone(0.95), back: 0.42 },
  );
}
export function paintBell(ctx: Ctx, pre: Pre, mood: Mood) {
  const bell = bellField(pre),
    lit = lightIn(FRONT, bell);
  standing(ctx, pre);
  paintField(ctx, bell, FRONT, (hit) => jellyAt(pre, mood, lit(hit)));
}

/** The ways its lightning runs, one fading into the next. */
export const VEINS = [0, 1, 2];
/** How strong it is at a point: where noise in the jelly folds over, forked. */
function forkAt(p: Vec, n: number) {
  const off = Math.abs(
    rough({ x: p.x * 0.026, y: p.y * 0.021, z: p.z * 0.026 }, 11 + n * 7) - 0.5,
  );
  return smooth(0.014, 0.004, off) * 0.95 + smooth(0.045, 0.006, off) * 0.3;
}
export function paintVeins(ctx: Ctx, pre: Pre, n: number) {
  const [r, g, b] = INKS[pre].spark;
  standing(ctx, pre);
  paintField(ctx, bellField(pre), FRONT, ({ p, seen }): Paint => [
    r,
    g,
    b,
    // Deep in the jelly: none at its very edge.
    clamp(forkAt(p, n)) * clamp(seen.z * 1.6 - 0.35),
  ]);
}

/** How wide a gilded one's trim is, its dark line, and the bead on a scallop. */
const TRIM = 9,
  LINE = 1.8,
  BEAD = 0.93;
export function paintTrim(ctx: Ctx, pre: Pre) {
  const bell = bellField(pre),
    lit = lightIn(FRONT, bell),
    dark = rgb(INKS[pre].line.calm);
  standing(ctx, pre);
  paintField(
    ctx,
    bell,
    FRONT,
    (hit) => {
      const { above, lobe } = overHem(pre, hit.p),
        top = TRIM + 5 * smooth(BEAD - 0.08, BEAD, lobe);
      return above > top ? dark : metal(GOLD, hit, lit(hit));
    },
    {
      shows({ p }) {
        const { above, lobe } = overHem(pre, p),
          top = TRIM + 5 * smooth(BEAD - 0.08, BEAD, lobe);
        return smooth(top + LINE + 1, top + LINE, above);
      },
    },
  );
}
