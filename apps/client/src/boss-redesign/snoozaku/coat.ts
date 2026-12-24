// Snoozaku's coat as a material: lavender fur, darker underneath, warm where
// the low sun rakes over it; and the way the hairs lie.
import { clamp, rgb, smooth } from "../kit/color";
import { DOWN, type Fur } from "../kit/fur";
import { noise, rough } from "../kit/noise";
import { blend, tones, type Material } from "../kit/solid";
import { add, unit, vec, type Vec } from "../kit/view";
import type { Materials } from "./palette";

const over = (p: Vec, k: number) => vec(p.x / k, p.y / k, p.z / k);

export interface Coat {
  /** How far a point is in the cream saddle: 0 not, 1 all. */
  cream?(p: Vec): number;
  blush?: { at: Vec; r: number }[];
  /** Darker under the chin, in the belly's shade: 0 none, 1 deep. */
  shaded?(p: Vec): number;
}
export function furOf(m: Materials, coat: Coat): Material {
  const fur = tones(m.fur),
    cream = tones(m.saddle),
    [sun, sky, blush] = [m.sun, m.sky, m.blush].map(rgb);
  return ({ p, seen, light }) => {
    const mottle = rough(over(p, 17), 5) - 0.5,
      level = clamp(
        0.02 +
          0.86 * smooth(0.1, 0.98, light) +
          mottle * 0.13 -
          0.34 * (coat.shaded?.(p) ?? 0),
      ),
      ragged = (noise(over(p, 6), 9) - 0.5) * 5,
      pale = coat.cream?.(vec(p.x, p.y, p.z + ragged)) ?? 0;
    let color = blend(fur(level), cream(0.12 + level), pale);
    for (const { at, r } of coat.blush ?? []) {
      const d = Math.hypot(p.x - at.x, p.y - at.y, p.z - at.z) / r;
      if (d < 1) color = blend(color, blush, smooth(1, 0.15, d) * 0.62);
    }
    // The sun behind its left shoulder, the sky on the other side.
    const edge = Math.pow(1 - clamp(seen.z), 1.8),
      sunny = clamp(0.62 * -seen.x + 0.5 * seen.y + 0.28),
      cool = clamp(0.7 * seen.x + 0.25 * seen.y);
    color = blend(color, sun, edge * sunny * 0.85);
    return blend(color, sky, edge * cool * 0.4 * (1 - pale));
  };
}

const LONG: Omit<Fur, "lies" | "seed"> = {
  long: 7.5,
  thick: 0.75,
  apart: 2.1,
  lift: 0.22,
  uneven: 0.34,
};
/** Down and back along the body and the legs. */
export const BODY_FUR: Fur = {
  ...LONG,
  lies: () => unit(add(DOWN, vec(0, 0, -1), 0.75)),
  seed: 11,
};
export const LEG_FUR: Fur = { ...LONG, long: 6.5, lies: () => DOWN, seed: 12 };
/** The longer wool that hangs down a leg, swept back behind it. */
export const LEG_WOOL: Fur = {
  ...LONG,
  long: 13,
  thick: 1.05,
  apart: 2.3,
  lift: 0.05,
  uneven: 0.4,
  lies: (p) => unit(vec(0, -1, p.z < 0 ? -0.22 : 0)),
  seed: 14,
};
/** Short as velvet on the face, out from the trunk. */
export const HEAD_FUR: Fur = {
  ...LONG,
  long: 4.6,
  thick: 0.55,
  apart: 1.75,
  lift: 0.16,
  uneven: 0.26,
  lies: (p) => unit(vec(p.x, p.y - 8, p.z - 58)),
  seed: 13,
};
