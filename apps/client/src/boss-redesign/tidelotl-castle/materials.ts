// What each thing it wears is made of, in the raid's one light.
import { smooth, type Ramp, type Rgb } from "../kit/color";
import { noise, cell, rough } from "../kit/noise";
import { blend, tones } from "../kit/solid";
import { vec, type Vec } from "../kit/view";
import { added, finished, type Finish, type Lit } from "../solids/light";
import type { Hit } from "../solids/march";
import type { Materials } from "./palette";

const times = (p: Vec, k: number) => vec(p.x * k, p.y * k, p.z * k);
/** A plain material; `lift` brightens it where its own shape wants light. */
export const stuff = (ramp: Ramp, finish: Finish) => {
  const tone = tones(ramp);
  return (lit: Lit, lift = 0): Rgb =>
    finished((light) => tone(light + lift), lit, finish);
};
const WARM: Rgb = [255, 232, 216];
/** Wet shell. `broad`: too wide and flat a place for a hard glint. */
export const shellOf = (m: Materials, broad = false) =>
  stuff(m.shell, {
    hard: broad ? 0 : 0.85,
    soft: broad ? 0.16 : 0.4,
    rim: WARM,
    back: 0.22,
  });
export const creamOf = (m: Materials) =>
  stuff(m.cream, { hard: 0.4, soft: 0.25 });
export const toyOf = (m: Materials) =>
  stuff(m.toy, { hard: 0.5, soft: 0.12, rim: [214, 236, 255], back: 0.2 });

/** How a grain of sand lies: how wet it is (0 to 1), and how dried out. */
export interface Damp {
  wet: number;
  dry?: boolean;
  lift?: number;
}
/** Sand: grains that catch the light or throw a speck of shade, never smooth. */
export function sandOf(m: Materials) {
  const [sunny, damp, dried] = [m.sand, m.wet, m.dry].map(tones);
  return ({ p }: Hit, lit: Lit, { wet, dry = false, lift = 0 }: Damp): Rgb => {
    const speck = noise(times(p, 0.85), 6),
      clump = rough(times(p, 0.12), 3) - 0.5,
      light =
        lit.light * 1.06 +
        lift +
        (noise(times(p, 0.42), 2) - 0.5) * 0.16 +
        clump * 0.12;
    let c = blend((dry ? dried : sunny)(light), damp(light + 0.04), wet);
    if (dry) {
      const crack = cell(times(p, 0.045), 5);
      c = blend(c, m.ink.sand, smooth(0.05, 0.015, crack.gap) * 0.55);
    }
    c = blend(c, m.ink.sand, 0.34 * smooth(0.3, 0.22, speck));
    c = added(c, [255, 252, 232], 0.6 * smooth(0.74, 0.82, speck));
    // Wet sand shines where it bends to the light.
    return added(c, [255, 255, 255], wet * 0.55 * lit.glint ** 30);
  };
}
/** Nacre: rose on one side, sea-green under it. */
export function pearlOf(m: Materials) {
  const nacre = stuff(m.pearl, { hard: 1, soft: 0.45 });
  return ({ seen }: Hit, lit: Lit): Rgb =>
    added(
      added(
        nacre(lit, 0.06),
        [255, 156, 196],
        0.6 * smooth(-0.1, 0.8, seen.x) * smooth(0.05, 0.6, lit.edge),
      ),
      [125, 240, 220],
      0.5 * smooth(-0.1, -0.8, seen.y),
    );
}
