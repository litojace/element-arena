// Wet ink: nearly black, violet where light skims it, and glossy.
import { clamp, rgb, smooth, type Rgb } from "../kit/color";
import { tones } from "../kit/solid";
import type { Vec } from "../kit/view";
import type { Hit } from "./march";

export const INK = tones([
  "#0b0620",
  "#150b38",
  "#23125a",
  "#371d86",
  "#5531b4",
  "#7d57dc",
]);
const COOL = rgb("#b9b4ff"),
  GLOSS = rgb("#f7f3ff");
/** Slow swirls in the ink: −1 to 1. */
export const swirls = (p: Vec) => {
  const u = p.x * 0.045 + Math.sin(p.y * 0.05 + p.z * 0.03) * 1.3,
    v = p.y * 0.05 + Math.sin(p.x * 0.055 + 1.7) * 1.1;
  return (
    0.6 * Math.sin(u * 1.9 + Math.sin(v * 1.7) * 1.4) +
    0.4 * Math.sin(v * 2.6 + Math.sin(u * 2.3 + 0.6) * 1.2)
  );
};
/** From above, on the viewer's left (kit/view.ts). */
const LIGHT = { x: -0.46, y: 0.74, z: 0.49 };
const added = (base: Rgb, light: Rgb, k: number): Rgb =>
  base.map(
    (v, i) => 255 - (255 - v) * (1 - (light[i] / 255) * clamp(k)),
  ) as Rgb;

export interface Wet {
  /** Brighter ink: a current in it. */
  lift?: number;
  gloss?: number;
  /** Its own color, from deep shade to full light: ink, unless it is gold. */
  tint?: (light: number) => Rgb;
}
export function wetInk(
  { p, seen }: Hit,
  { lift = 0, gloss = 1, tint = INK }: Wet = {},
): Rgb {
  const lit = clamp(seen.x * LIGHT.x + seen.y * LIGHT.y + seen.z * LIGHT.z),
    edge = 1 - clamp(seen.z),
    swirl = swirls(p);
  // Its own color: mostly dark, lifting toward the light.
  let c = tint(0.1 + 0.46 * lit ** 1.5 + swirl * 0.045 + lift);
  // The night sky on what faces up; one clean line of it along the edge.
  const up = smooth(0.35, 0.95, seen.y) * 0.2,
    line = smooth(0.62, 0.86, edge) * (1 - smooth(0.93, 1, edge)),
    above = smooth(-0.25, 0.65, seen.y - seen.x * 0.35);
  c = added(c, COOL, up + line * above * 0.62);
  // The wet: a sharp light, and a soft one round it.
  const hz = LIGHT.z + 1,
    hl = Math.hypot(LIGHT.x, LIGHT.y, hz),
    h = clamp((seen.x * LIGHT.x + seen.y * LIGHT.y + seen.z * hz) / hl);
  c = added(c, COOL, h ** 26 * 0.42 * gloss);
  return added(c, GLOSS, smooth(0.989, 0.994, h) * 0.95 * gloss);
}
