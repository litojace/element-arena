/**
 * Long thin cloud over the Gardens at night: bands drawn out by the wind,
 * one sky's worth and no puffs, the moon along their upper edges.
 */
import {
  clamp01,
  css,
  fbm,
  mix,
  texture,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { GARDEN } from "../../../../comic/scenery/paint/gardens-palette";

export interface Band {
  /** Its middle, how long and how thick it is. */
  x: number;
  y: number;
  long: number;
  thick: number;
  /** How much of the sky it hides at its thickest (0..1). */
  dense: number;
}

const ease = (t: number) => t * t * (3 - 2 * t);

/** The bands, each lit the more the nearer it lies to the `moon`. */
export function nightClouds(
  c: Ctx,
  bands: readonly Band[],
  moon: { x: number; y: number; reach: number },
  seed: number,
) {
  bands.forEach(({ x, y, long, thick, dense }, i) => {
    const own = seed + i * 17;
    /** How deep in the cloud a spot is: 0 at its edge, less outside. */
    const body = (px: number, py: number) => {
      const u = (px - x) / (long / 2);
      // Its spine drifts; it is thick by its middle and thins to a thread.
      const spine = (fbm(px / 190, 1.5, own, 2) - 0.5) * thick * 0.8;
      const full = ease(clamp01(1 - Math.abs(u)));
      const v = (py - y - spine) / (thick * (0.12 + 0.88 * full));
      // Flat below, combed out above.
      const shape = 1 - Math.abs(v) ** (v > 0 ? 1.6 : 1.1);
      const wisps = fbm(px / 74, (py - spine) / 8, own + 3, 4) - 0.5;
      return shape * full ** 0.5 + wisps * 1.25 - 0.12;
    };
    texture(c, x - long / 2, y - thick * 2, long, thick * 4, 1.5, (px, py) => {
      const deep = body(px, py);
      if (deep <= 0) return [0, 0, 0, 0];
      const near =
        1 - clamp01(Math.hypot(px - moon.x, (py - moon.y) * 1.6) / moon.reach);
      // Where there is less cloud just above, the moon gets in.
      const open = clamp01((deep - body(px, py - thick * 0.2)) * 1.7 + 0.04);
      const lit = open * (0.45 + near * 0.55);
      let col = mix(GARDEN.cloud, GARDEN.cloudLit, clamp01(lit * 1.5));
      col = mix(col, GARDEN.moonGlow, clamp01(lit * near * 1.3));
      const ends = ease(clamp01((1 - Math.abs((px - x) / (long / 2))) * 3));
      return [...col, 255 * dense * ease(clamp01(deep * 2.1)) * ends];
    });
  });
  // The moon's own light in the air round it.
  const glow = c.createRadialGradient(
    moon.x,
    moon.y,
    0,
    moon.x,
    moon.y,
    moon.reach * 0.42,
  );
  glow.addColorStop(0, css(GARDEN.moonGlow, 0.16));
  glow.addColorStop(1, css(GARDEN.moonGlow, 0));
  c.fillStyle = glow;
  c.fillRect(
    moon.x - moon.reach,
    moon.y - moon.reach,
    moon.reach * 2,
    moon.reach * 2,
  );
}
