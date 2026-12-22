import { mixColour } from "../animation/colour-cycle";
import type { G } from "../fx-kits";

/**
 * Drawn flames for Cindrake's fire: solid tongues in three tones, dark at the
 * edge and pale at the heart, that lick upward. Tools only.
 */
export const FIRE = {
  ink: 0x5a1208,
  deep: 0xd8391a,
  body: 0xff7a22,
  gold: 0xffc23c,
  pale: 0xfff0b0,
};

/** One tongue's outline: a fat foot at (x, y) drawn out to a bent tip. */
function tongue(
  x: number,
  y: number,
  wide: number,
  tall: number,
  lean: number,
) {
  const left: { x: number; y: number }[] = [],
    right: { x: number; y: number }[] = [],
    steps = 6;
  for (let i = 0; i <= steps; i++) {
    const k = i / steps,
      // Fullest a fifth of the way up, then drawn out to its point.
      w = wide * (k < 0.2 ? 0.72 + 1.4 * k : 1 - ((k - 0.2) / 0.8) ** 1.25),
      bend = lean * k * k;
    left.push({ x: x + bend - w, y: y - tall * k });
    right.push({ x: x + bend + w, y: y - tall * k });
  }
  return [...left, ...right.reverse()];
}

/** A tongue of fire standing at (x, y); `beat` is its own time in radians. */
export function flameTongue(
  g: G,
  x: number,
  y: number,
  wide: number,
  tall: number,
  beat: number,
  alpha = 1,
) {
  if (alpha <= 0 || tall <= 1) return;
  const h = tall * (1 + 0.16 * Math.sin(beat)),
    lean = wide * 0.9 * Math.sin(beat * 0.7 + 1),
    layer = (color: number, w: number, k: number) =>
      g
        .fillStyle(color, alpha)
        .fillPoints(tongue(x, y, wide * w, h * k, lean * k), true);
  layer(FIRE.ink, 1.24, 1.1);
  layer(FIRE.deep, 1, 1);
  layer(FIRE.body, 0.76, 0.8);
  layer(FIRE.gold, 0.5, 0.56);
  if (tall > 22) layer(FIRE.pale, 0.26, 0.34);
}

/** Fire's colour from its edge (0) to its heart (1). */
export function heat(k: number) {
  if (k < 0.35) return mixColour(FIRE.deep, FIRE.body, k / 0.35);
  if (k < 0.7) return mixColour(FIRE.body, FIRE.gold, (k - 0.35) / 0.35);
  return mixColour(FIRE.gold, FIRE.pale, Math.min(1, (k - 0.7) / 0.3));
}
