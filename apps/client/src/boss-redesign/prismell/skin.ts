// Prismell's skin as a material: pearl, pebbled fine as sugar, warm where
// the sun falls and violet where it doesn't.
import { clamp, rgb, smooth } from "../kit/color";
import { cell, noise, rough } from "../kit/noise";
import { blend, lit, tones, type Material } from "../kit/solid";
import { vec, type Vec } from "../kit/view";
import type { Materials } from "./palette";

const over = (p: Vec, k: number) => vec(p.x / k, p.y / k, p.z / k);

export interface Pearl {
  /** Its light gone out. */
  dim?: boolean;
  /** How pebbled a point is: smooth on the face, rough down the foot. */
  pebbled(p: Vec): number;
  /** How far a point is in the fair face. */
  fair?(p: Vec): number;
  blush?: { at: Vec; r: number }[];
}
export function pearlOf(
  m: Materials,
  { dim, pebbled, fair, blush }: Pearl,
): Material {
  const skin = tones(dim ? m.ash : m.skin),
    face = tones(m.fair),
    [sun, sky, gleam, rosy] = [m.sun, m.sky, m.gleam, m.blush].map(rgb);
  return ({ p, seen, light }) => {
    const rubbed = pebbled(p),
      stone = cell(over(p, 3.6), 5),
      mottled = rough(over(p, 13), 8) - 0.5,
      level = clamp(
        0.02 +
          0.8 * smooth(0.1, 1, light) +
          mottled * 0.18 +
          rubbed * (0.45 - stone.near) * 0.42,
      );
    let color = skin(level);
    if (fair && !dim) color = blend(color, face(level * 1.06), fair(p));
    for (const { at, r } of blush ?? []) {
      const d = Math.hypot(p.x - at.x, p.y - at.y, p.z - at.z) / r;
      if (d < 1 && !dim)
        color = blend(color, rosy, smooth(1, 0.25, d + mottled * 0.3) * 0.72);
    }
    const edge = Math.pow(1 - clamp(seen.z), 2.2);
    if (dim) return blend(color, skin(0.95), edge * 0.2);
    color = blend(
      color,
      sun,
      edge * clamp(0.65 * -seen.x + 0.5 * seen.y + 0.15) * 0.8,
    );
    color = blend(color, sky, edge * clamp(seen.x * 0.8 - seen.y * 0.3) * 0.42);
    // Grains of it wink.
    const wink = stone.id > 0.86 ? smooth(0.42, 0.12, stone.near) : 0;
    color = blend(
      color,
      gleam,
      wink * (0.25 + 0.75 * rubbed) * smooth(0.35, 0.8, light) * 0.9,
    );
    const shine = Math.max(0, seen.x * -0.38 + seen.y * 0.55 + seen.z * 0.74);
    return lit(
      color,
      gleam,
      Math.pow(shine, 30) * 0.14 * (0.6 + noise(over(p, 6), 9) * 0.8),
    );
  };
}
