// Tidelotl's skin as a material: wet and speckled, melting into a pale chin
// and belly where light off the water plays.
import { clamp, rgb, smooth, type Rgb } from "../kit/color";
import { cell, noise, rough } from "../kit/noise";
import { blend, lit, tones, type Material, type Skin } from "../kit/solid";
import { unit, vec, type Vec } from "../kit/view";
import type { Materials } from "./palette";

const scaled = (p: Vec, k: number) => vec(p.x / k, p.y / k, p.z / k);
/** Halfway between the light and us: where wet skin gleams. */
const GLEAM = unit(vec(-0.42, 0.62, 1.05));

export interface Coat {
  /** How far a point is in the pale part: 0 not, 1 all. */
  pale(p: Vec): number;
  /** How thick the speckles lie at a point, 0..1. */
  speckled(p: Vec): number;
  /** Rosy places, if it has cheeks. */
  blush?: { at: Vec; r: number }[];
}

export function skinOf(m: Materials, coat: Coat): Material {
  const skin = tones(m.skin),
    cream = tones(m.cream);
  const [ripple, sky, gleam, speck, star, blush] = [
    m.ripple,
    m.sky,
    m.gleam,
    m.speck,
    m.star,
    m.blush,
  ].map(rgb);

  /** Dark blots, large and small, with pale specks strewn between. */
  const speckles = (color: Rgb, { p, seen }: Skin, pale: number) => {
    const thick = coat.speckled(p) * (1 - pale);
    if (thick <= 0.02) return color;
    let out = color;
    for (const [size, salt, share] of [
      [18, 11, 0.6],
      [10.5, 23, 0.72],
      [6.5, 31, 0.5],
    ]) {
      const wavy = noise(scaled(p, size * 0.45), salt + 5) * 0.34,
        c = cell(scaled(p, size), salt),
        r = (0.2 + (c.id / share) * 0.22) * smooth(0, 0.35, thick);
      if (c.id < share && r > 0.06)
        out = blend(
          out,
          speck,
          smooth(r + 0.07, r - 0.05, c.near + wavy - 0.12) * 0.82,
        );
    }
    const s = cell(scaled(p, 13), 41);
    if (s.id > 1 - 0.5 * m.starry - 0.12)
      out = blend(
        out,
        star,
        smooth(0.17, 0.08, s.near) *
          (0.35 + 0.6 * m.starry) *
          clamp(seen.z * 2),
      );
    return out;
  };
  /** Light the ripples throw: a bright net, broken up. */
  const net = (p: Vec) => {
    const bent = vec(
      p.x + noise(scaled(p, 22), 61) * 16,
      p.y * 1.25 + noise(scaled(p, 22), 62) * 16,
      p.z + noise(scaled(p, 22), 63) * 16,
    );
    return (
      smooth(0.16, 0.01, cell(scaled(bent, 27), 71).gap) *
      smooth(0.25, 0.6, noise(scaled(p, 34), 75))
    );
  };

  return (at) => {
    const { p, n, seen, light } = at,
      grain = rough(scaled(p, 15), 3) - 0.5,
      brushed = rough(vec(p.x / 34, p.y / 7, p.z / 34), 7) - 0.5,
      pale = clamp(coat.pale(p) + grain * 0.22 * (coat.pale(p) > 0.01 ? 1 : 0)),
      level = clamp(
        0.03 + 0.92 * smooth(0.08, 1, light) + grain * 0.1 + brushed * 0.1,
      );
    let color = blend(skin(level * 0.94), cream(0.2 + level * 0.9), pale);
    color = speckles(color, at, pale);
    for (const { at: c, r } of coat.blush ?? []) {
      const d = Math.hypot(p.x - c.x, p.y - c.y, p.z - c.z) / r;
      if (d < 1)
        color = blend(color, blush, smooth(1, 0.3, d + grain * 0.3) * 0.9);
    }
    // Light off the water, on whatever faces down to it.
    const low = smooth(0.35, -0.55, n.y);
    color = lit(color, ripple, net(p) * low * (0.24 + 0.34 * pale));
    // The rim: sky on the lit side, deep water on the other.
    const edge = Math.pow(1 - clamp(seen.z), 2.6),
      up = clamp(0.5 + 0.5 * (seen.y - seen.x * 0.7));
    color = blend(color, skin(0.02), edge * 0.55 * (1 - up));
    color = blend(color, sky, edge * 0.62 * up);
    // Wet: a broad sheen, and hard gleams where the skin is uneven.
    const facing = clamp(
      seen.x * GLEAM.x + seen.y * GLEAM.y + seen.z * GLEAM.z,
    );
    color = lit(color, sky, Math.pow(facing, 14) * 0.2);
    const pore = noise(scaled(p, 3.4), 91),
      streak = noise(vec(p.x / 16, p.y / 4.5, p.z / 16), 93);
    color = blend(
      color,
      gleam,
      Math.pow(facing, 34) * smooth(0.46, 0.72, streak) * 0.75 +
        Math.pow(facing, 6) * smooth(0.83, 0.9, pore) * 0.5 * (1 - pale * 0.5),
    );
    return color;
  };
}
