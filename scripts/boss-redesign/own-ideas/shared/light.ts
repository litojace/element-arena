// The one light every idea is drawn in: high, on the viewer's left. How much
// of it reaches a point of a solid, what it leaves dark, and its glint.
import {
  clamp,
  smooth,
  type Rgb,
} from "../../../../apps/client/src/boss-redesign/kit/color";
import {
  blend,
  raysOf,
  tones,
} from "../../../../apps/client/src/boss-redesign/kit/solid";
import {
  viewAt,
  type Vec,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import type { Field } from "../../inkpurr-ideas/field";
import type { Hit } from "../../inkpurr-ideas/march";

export const FRONT = viewAt(0, 0);
const TO_LIGHT: Vec = { x: -0.46, y: 0.74, z: 0.49 };
/** The same, in body space. */
const AIM = raysOf(FRONT).at(TO_LIGHT.x, -TO_LIGHT.y, TO_LIGHT.z);

export interface Lit {
  /** 0 shade, 1 full light, with what stands in the way. */
  light: number;
  /** How open the place is: 0 a crease, 1 clear. */
  open: number;
  /** The glint: 1 where the light bounces straight at us. */
  glint: number;
  /** 0 facing us, 1 the very edge. */
  edge: number;
}
/** How a point is lit, given what stands round it. */
export function litAt({ p, n, seen }: Hit, around?: Field): Lit {
  const facing =
    seen.x * TO_LIGHT.x + seen.y * TO_LIGHT.y + seen.z * TO_LIGHT.z;
  let open = 1,
    clear = 1;
  if (around) {
    for (const reach of [4, 10, 20])
      open -=
        clamp(
          1 -
            around(p.x + n.x * reach, p.y + n.y * reach, p.z + n.z * reach) /
              reach,
        ) * 0.3;
    for (let t = 7; t < 90; t += 9)
      clear = Math.min(
        clear,
        0.5 +
          (around(
            p.x + n.x * 2 + AIM.x * t,
            p.y + n.y * 2 + AIM.y * t,
            p.z + n.z * 2 + AIM.z * t,
          ) *
            7) /
            t,
      );
  }
  const hz = TO_LIGHT.z + 1,
    long = Math.hypot(TO_LIGHT.x, TO_LIGHT.y, hz);
  return {
    light:
      clamp(0.5 + 0.5 * facing) ** 1.25 *
      (0.55 + 0.45 * clamp(clear)) *
      (0.5 + 0.5 * clamp(open)),
    open: clamp(open),
    glint: clamp(
      (seen.x * TO_LIGHT.x + seen.y * TO_LIGHT.y + seen.z * hz) / long,
    ),
    edge: 1 - clamp(seen.z),
  };
}
/** Light laid on top of a color, never past white. */
export const added = (base: Rgb, light: Rgb, k: number): Rgb =>
  base.map(
    (v, i) => 255 - (255 - v) * (1 - (light[i] / 255) * clamp(k)),
  ) as Rgb;

type Tone = (light: number) => Rgb;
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
export const BRASS = tones([
  "#5a2a08",
  "#a4600f",
  "#e2a02a",
  "#ffd766",
  "#fff6cc",
]);
/** Polished metal: bright and dark bands that follow its bend. */
export function metal(tone: Tone, hit: Hit, lit: Lit): Rgb {
  const band = 0.5 + 0.5 * Math.sin(hit.seen.y * 6.5 + hit.seen.x * 2.6 + 0.4);
  return added(
    tone(lit.light * 0.78 + band * 0.2),
    WHITE,
    smooth(0.955, 0.99, lit.glint) * 0.95,
  );
}
