// Wet ink: nearly black, violet where light skims it, glossy, and seen
// through where a light burns inside. The farther the light has to come
// through it, the redder and dimmer it gets: gold, ember, wine, then ink.
import { clamp, rgb, smooth, type Rgb } from "../kit/color";
import { blend, tones } from "../kit/solid";
import type { Vec } from "../kit/view";
import type { Field } from "./field";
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
  GLOSS = rgb("#f7f3ff"),
  WARM = rgb("#ffb45a"),
  SWIM = rgb("#ffd98a");
/** How far each color of light gets through ink (units). */
const REACH = [19, 12, 7.5];
/** How strongly each shows, summed over the slices of our line of sight. */
const SHINE = [0.98, 0.7, 0.34];
const SAMPLES = 16,
  SLICE = 7;

/** A light inside or beside the ink. */
export interface Glow {
  at: Vec;
  /** As big as this before the ink begins to take it. */
  core: number;
  /** 0 out, 1 burning. */
  strong: number;
  /** How brightly it swims in the ink round it (1). */
  swims?: number;
  /** What it shines from, seen on screen: its picture's color at a point. */
  picture?: (
    x: number,
    y: number,
  ) => [r: number, g: number, b: number, a: number];
}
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
  /** What light shines through, where it does. */
  body?: Field;
  /** How much of that light comes through here (1: all of it). */
  clear?: number;
  /** Brighter ink: a current in it. */
  lift?: number;
  gloss?: number;
  /** Its own color, from deep shade to full light: ink, unless it is gold. */
  tint?: (light: number) => Rgb;
}
export function wetInk(
  { p, n, seen, near, x, y }: Hit,
  glow: Glow | undefined,
  { body, clear = 1, lift = 0, gloss = 1, tint = INK }: Wet = {},
): Rgb {
  const lit = clamp(seen.x * LIGHT.x + seen.y * LIGHT.y + seen.z * LIGHT.z),
    edge = 1 - clamp(seen.z),
    swirl = swirls(p);
  // Its own color: mostly dark, lifting toward the light.
  let c = tint(0.1 + 0.46 * lit ** 1.5 + swirl * 0.045 + lift);
  if (glow && glow.strong > 0) {
    const dx = p.x - glow.at.x,
      dy = p.y - glow.at.y,
      dz = p.z - glow.at.z,
      far = Math.hypot(dx, dy, dz) || 1;
    if (body) {
      // The light that gathers along our line of sight through the ink.
      const sum = [0, 0, 0],
        murk = 1 + swirl * 0.34;
      for (let i = 0; i < SAMPLES; i++) {
        const deep = (i + 0.5) * SLICE,
          sx = p.x - near.x * deep,
          sy = p.y - near.y * deep,
          sz = p.z - near.z * deep;
        if (body(sx, sy, sz) > 0) break;
        const from = Math.max(
          0,
          Math.hypot(sx - glow.at.x, sy - glow.at.y, sz - glow.at.z) -
            glow.core,
        );
        for (let k = 0; k < 3; k++)
          sum[k] += Math.exp((-(from * 1.05 + deep * 0.55) * murk) / REACH[k]);
      }
      c = c.map((v, k) => {
        const light = 1 - Math.exp(-sum[k] * SHINE[k] * glow.strong * clear);
        return v + (255 - v) * light;
      }) as Rgb;
      // Light swimming in it: thin bright curls where the swirls turn over.
      const curl = Math.exp(
        -((swirls({ x: p.x * 1.25, y: p.y * 1.25, z: 0 }) / 0.26) ** 2),
      );
      c = added(
        c,
        SWIM,
        curl *
          clear *
          glow.strong *
          (glow.swims ?? 1) *
          0.36 *
          Math.exp(-far / 44),
      );
      const seenIn = glow.picture?.(x, y);
      if (seenIn && seenIn[3]) {
        const shows = clamp(1.15 - edge * 1.4) * (seenIn[3] / 255) * clear;
        c = blend(c, [seenIn[0], seenIn[1], seenIn[2]], shows * 0.9);
      }
    }
    // On its skin: what faces the light is warmed by it.
    const facing = clamp(-(n.x * dx + n.y * dy + n.z * dz) / far);
    c = added(c, WARM, facing * glow.strong * Math.exp(-far / 62) * 1.7);
  }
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
