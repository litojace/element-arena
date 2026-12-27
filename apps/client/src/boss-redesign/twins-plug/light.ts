// The light the twins are painted in: high, on the viewer's left whichever way
// they turn. How much of it reaches a point of a solid, and its glint.
import { clamp, smooth, type Rgb } from "../kit/color";
import { blend, raysOf } from "../kit/solid";
import { unit, vec, type Vec, type View } from "../kit/view";
import type { Field } from "./field";
import type { Hit } from "./march";

const TO_LIGHT = vec(-0.46, 0.74, 0.49);
const HALFWAY = unit(vec(TO_LIGHT.x, TO_LIGHT.y, TO_LIGHT.z + 1));
const dot = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y + a.z * b.z;

export interface Lit {
  /** 0 shade, 1 full light, with what stands in the way. */
  light: number;
  /** The glint: 1 where the light bounces straight at us. */
  glint: number;
  /** 0 facing us, 1 the very edge. */
  edge: number;
}
/** What lights a view: how a point is lit, given what stands round it. */
export function lightIn(view: View, around: Field) {
  // The way to the light, in body space.
  const aim = raysOf(view).at(TO_LIGHT.x, -TO_LIGHT.y, TO_LIGHT.z),
    from = (p: Vec, n: Vec, out: number, t: number) =>
      around(
        p.x + n.x * out + aim.x * t,
        p.y + n.y * out + aim.y * t,
        p.z + n.z * out + aim.z * t,
      );
  return ({ p, n, seen }: Hit): Lit => {
    let open = 1,
      clear = 1;
    for (const reach of [4, 10, 20])
      open -= clamp(1 - from(p, n, reach, 0) / reach) * 0.3;
    for (let t = 7; t < 90; t += 9)
      clear = Math.min(clear, 0.5 + (from(p, n, 2, t) * 7) / t);
    return {
      light:
        clamp(0.5 + 0.5 * dot(seen, TO_LIGHT)) ** 1.25 *
        (0.55 + 0.45 * clamp(clear)) *
        (0.5 + 0.5 * clamp(open)),
      glint: clamp(dot(seen, HALFWAY)),
      edge: 1 - clamp(seen.z),
    };
  };
}
/** Light laid on top of a color, never past white. */
export const added = (base: Rgb, light: Rgb, k: number): Rgb =>
  base.map(
    (v, i) => 255 - (255 - v) * (1 - (light[i] / 255) * clamp(k)),
  ) as Rgb;

export type Tone = (light: number) => Rgb;
export interface Finish {
  /** A hard glint and a soft one round it: 0 to 1 each. */
  hard?: number;
  soft?: number;
  /** What comes back off the room along its shaded edge. */
  rim?: Rgb;
  back?: number;
}
const WHITE: Rgb = [255, 253, 246];
/** A plain material in this light. */
export function finished(
  tone: Tone,
  lit: Lit,
  { hard = 0, soft = 0.2, rim, back = 0.35 }: Finish = {},
): Rgb {
  let c = tone(lit.light);
  if (rim) c = blend(c, rim, smooth(0.5, 1, lit.edge) * back);
  c = added(c, WHITE, lit.glint ** 24 * soft);
  return added(c, WHITE, smooth(0.984, 0.993, lit.glint) * hard);
}
/** Polished metal: bright and dark bands that follow its bend. */
export function metal(tone: Tone, { seen }: Hit, lit: Lit): Rgb {
  const band = 0.5 + 0.5 * Math.sin(seen.y * 6.5 + seen.x * 2.6 + 0.4);
  return added(
    tone(lit.light * 0.78 + band * 0.2),
    WHITE,
    smooth(0.955, 0.99, lit.glint) * 0.95,
  );
}
