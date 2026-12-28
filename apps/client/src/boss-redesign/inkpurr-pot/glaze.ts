// What the pot is made of: white glaze under a night sky, gold, and the light
// on them. Kept a shade under the yard's own lights: no part of it is as
// bright as a warning, a lit tile or the lantern a player carries.
import { clamp, smooth, type Rgb } from "../kit/color";
import { blend, tones } from "../kit/solid";
import type { Hit } from "../solids/march";

const CLAY = tones(["#3f3f82", "#7277b8", "#a9add8", "#d0d1e8", "#e6e3ee"]),
  GOLD = tones(["#5b2a06", "#a05f0f", "#d9951f", "#f2c04a", "#fbe7a8"]),
  COBALT: Rgb = [38, 58, 168],
  COBALT_SHADE: Rgb = [16, 20, 84],
  /** The violet yard along its far side. */
  YARD: Rgb = [122, 104, 210];
/** From above, on the viewer's left (kit/view.ts). */
const LIGHT = { x: -0.46, y: 0.74, z: 0.49 };

function lightOn({ seen }: Hit) {
  const lit = clamp(
      0.5 + 0.5 * (seen.x * LIGHT.x + seen.y * LIGHT.y + seen.z * LIGHT.z),
    ),
    long = Math.hypot(LIGHT.x, LIGHT.y, LIGHT.z + 1),
    mirrors = clamp(
      (seen.x * LIGHT.x + seen.y * LIGHT.y + seen.z * (LIGHT.z + 1)) / long,
    );
  return { lit, mirrors };
}
export function goldAt(hit: Hit): Rgb {
  const { lit, mirrors } = lightOn(hit),
    band = 0.5 + 0.5 * Math.sin(hit.seen.y * 7 + hit.seen.x * 3);
  return blend(
    GOLD(lit ** 1.6 * 0.8 + band * 0.16),
    [255, 248, 220],
    smooth(0.96, 0.99, mirrors) * 0.8,
  );
}
/** `painted`: how much cobalt lies there; `shade`: how much of the light what hangs over it keeps off. */
export function clayAt(hit: Hit, painted: number, shade: number): Rgb {
  const { lit, mirrors } = lightOn(hit),
    edge = 1 - clamp(hit.seen.z);
  let c = CLAY(lit ** 1.4 * (1 - shade * 0.5));
  c = blend(c, blend(COBALT, COBALT_SHADE, 1 - lit), painted * 0.9);
  c = blend(c, YARD, smooth(0.55, 1, edge) * 0.55);
  return blend(c, [250, 248, 255], smooth(0.984, 0.992, mirrors) * 0.8);
}
