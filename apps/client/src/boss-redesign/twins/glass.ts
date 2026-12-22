// Clear jelly, lit: bright where it turns away from us, deep through its
// middle, a window's shine on its shoulder and a little pastel in its skin.
import { blend, lit } from "../kit/solid";
import { clamp, smooth, type Paint, type Rgb } from "../kit/color";
import { noise, rough } from "../kit/noise";
import { unit, vec, type Vec } from "../kit/view";
import type { Glass } from "./palette";

const WHITE: Rgb = [255, 255, 255];
/** Halfway between the light and us: where it shines. */
const SHINE = unit(vec(-0.42, 0.62, 0.66));
const dot = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y + a.z * b.z;

export interface Clear {
  /** Which way it faces on screen, and how lit it is. */
  seen: Vec;
  light: number;
  /** Where it is, for the swirls in it. */
  p: Vec;
  /** How much of the light pools here, 0..1, and how deep a fold it is in. */
  pool?: number;
  fold?: number;
}
export function glass(
  { seen, light, p, pool = 0, fold = 0 }: Clear,
  g: Glass,
): Paint {
  const facing = clamp(seen.z),
    edge = Math.pow(1 - facing, 2.4),
    // Off the noise's own grid, which would show as level lines.
    q = vec(p.x * 0.8 + p.y * 0.6, p.y * 0.8 - p.x * 0.6 + p.z * 0.3, p.z),
    swirl = rough({ x: q.x / 26, y: q.y / 15, z: q.z / 26 }, 3),
    thin = noise({ x: q.x / 22 + 7, y: q.y / 17, z: q.z / 22 }, 5);
  let c = blend(g.deep, g.body, smooth(0.12, 0.62, light));
  c = blend(c, g.pale, smooth(0.5, 1, light) * 0.55 + pool * 0.6);
  // Clouds of it, thicker and thinner.
  c = blend(c, g.deep, smooth(0.45, 0.8, swirl) * 0.4 * (1 - pool));
  c = blend(c, g.sheen, smooth(0.45, 0.8, thin) * 0.42);
  c = blend(c, g.deep, fold * 0.55);
  c = blend(c, g.edge, edge * 0.8);
  const gleam = Math.pow(clamp(dot(seen, SHINE)), 60),
    soft = Math.pow(clamp(dot(seen, SHINE)), 9);
  c = lit(c, WHITE, gleam * 0.85 + soft * 0.16);
  return [
    c[0],
    c[1],
    c[2],
    clamp(g.solid + edge * 0.3 + gleam + pool * 0.1 + fold * 0.1),
  ];
}
