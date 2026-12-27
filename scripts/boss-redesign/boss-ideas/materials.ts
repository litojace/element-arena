// What the bosses' own ideas are made of: each takes the light at a point and
// gives its color there.
import {
  clamp,
  rgb,
  smooth,
  type Ramp,
  type Rgb,
} from "../../../apps/client/src/boss-redesign/kit/color";
import {
  cell,
  noise,
  rough,
} from "../../../apps/client/src/boss-redesign/kit/noise";
import { blend, tones } from "../../../apps/client/src/boss-redesign/kit/solid";
import { vec, type Vec } from "../../../apps/client/src/boss-redesign/kit/view";
import type { Lit } from "./scene";
import type { Lump } from "./shapes";

export const at = (p: Vec, k: number) => vec(p.x * k, p.y * k, p.z * k);
/** Light laid over a color, never past white. */
export const over = (base: Rgb, light: Rgb, k: number): Rgb =>
  base.map(
    (v, i) => 255 - (255 - v) * (1 - (light[i] / 255) * clamp(k)),
  ) as Rgb;
const WHITE: Rgb = [255, 255, 255];

export interface Finish {
  ramp: Ramp;
  /** A hard wet light, and a wide soft one. */
  wet?: number;
  sheen?: number;
  /** The sky along its edge. */
  sky?: string;
  rim?: number;
  /** Fine marks in it: how strong, and how many to a unit. */
  grain?: number;
  fine?: number;
}
/** Anything plain: skin, cloth, horn, metal, by its tones and its shine. */
export function plain(o: Finish) {
  const tone = tones(o.ramp),
    sky = rgb(o.sky ?? "#dfe9ff");
  return (h: Lit, lift = 0): Rgb => {
    const mark = o.grain
      ? (rough(at(h.p, o.fine ?? 0.2)) - 0.5) * 2 * o.grain
      : 0;
    let c = tone(h.light + lift + mark);
    if (o.rim)
      c = over(
        c,
        sky,
        o.rim * smooth(0.5, 0.95, h.edge) * smooth(-0.4, 0.6, h.seen.y),
      );
    if (o.sheen) c = over(c, sky, o.sheen * h.glint ** 22);
    if (o.wet) c = over(c, WHITE, o.wet * smooth(0.986, 0.993, h.glint));
    return c;
  };
}
/** Old polished brass, as Tidelotl's and Snoozaku's things are made of. */
export const BRASS: Ramp = [
  "#5a2f10",
  "#98601c",
  "#d6992e",
  "#f7cd5c",
  "#fff0b0",
  "#fffdee",
];
export const BRASS_INK: Rgb = [74, 36, 16];
export const brass = plain({
  ramp: BRASS,
  sheen: 0.6,
  wet: 0.95,
  rim: 0.35,
  sky: "#fff4cf",
});
/** Curls of wool: each lump is wound like a snail, one lock over the next. */
export function wool(
  ramp: Ramp,
  lumpOf: (p: Vec) => Lump | undefined,
  /** The middle of the whole coat: it is lit as one round thing too. */
  middle?: Vec,
) {
  const tone = tones(ramp);
  return (h: Lit): Rgb => {
    const l = lumpOf(h.p);
    let mark = 0;
    if (l) {
      // Round the lump's own middle as we see it.
      const dx = h.p.x - l.at.x,
        dy = h.p.y - l.at.y,
        r = Math.hypot(dx, dy) / l.r,
        a = Math.atan2(dy, dx) * (l.id % 2 ? 1 : -1),
        wound = Math.sin(a + r * 8.4 + l.id * 2.1);
      mark =
        -0.17 * smooth(0.55, 1, wound) * smooth(0.12, 0.3, r) +
        0.05 * smooth(0.2, 0.9, -wound) +
        0.03 * Math.sin(a * 9 + r * 30);
      mark += ((l.id * 0.618) % 1) * 0.08 - 0.04;
    }
    if (middle) {
      const x = h.p.x - middle.x,
        y = h.p.y - middle.y,
        z = h.p.z - middle.z;
      mark +=
        (0.2 * (-0.48 * x + 0.74 * y + 0.47 * z)) / (Math.hypot(x, y, z) || 1) -
        0.07;
    }
    return tone(0.14 + h.light * 1.06 + mark - (1 - h.open) * 0.14);
  };
}
/** Weathered blocks: worn grain, chips, and a seam between courses. */
export function stone(ramp: Ramp) {
  const tone = tones(ramp);
  return (h: Lit, own: Vec, seam = 0): Rgb => {
    const crack = cell(at(own, 0.036), 5),
      worn = rough(at(own, 0.12), 3),
      pit = noise(at(own, 0.42), 9);
    return tone(
      h.light * 1.05 +
        (worn - 0.5) * 0.2 -
        smooth(0.74, 0.86, pit) * 0.13 -
        smooth(0.045, 0.012, crack.gap) * 0.24 -
        seam * 0.3,
    );
  };
}
/** Amber: light sinks in, warms, and comes out on the far side. */
export function amber(ramp: Ramp) {
  const tone = tones(ramp),
    hot = rgb("#fff3b8");
  return (h: Lit, ridge = 0): Rgb => {
    const through =
        0.5 + 0.5 * (h.seen.x * 0.5 - h.seen.y * 0.75 + (1 - h.edge) * 0.2),
      cloud = noise(at(h.p, 0.07), 4) - 0.5;
    let c = tone(0.16 + h.light * 0.62 + through * 0.26 + cloud * 0.2 + ridge);
    c = over(c, hot, 0.5 * h.glint ** 30);
    return over(c, WHITE, smooth(0.985, 0.992, h.glint) * 0.9);
  };
}
/** Short fur: fine strokes that lie the way `flow` says. */
export function fur(ramp: Ramp, flow: (p: Vec) => Vec, strong = 0.1) {
  const tone = tones(ramp);
  return (h: Lit, lift = 0): Rgb => {
    const d = flow(h.p),
      along = h.p.x * d.x + h.p.y * d.y + h.p.z * d.z,
      // Fine across the lie of it, long down it.
      q = vec(
        (h.p.x - d.x * along) * 0.62 + d.x * along * 0.09,
        (h.p.y - d.y * along) * 0.62 + d.y * along * 0.09,
        (h.p.z - d.z * along) * 0.62 + d.z * along * 0.09,
      ),
      hair = noise(q, 2) - 0.5,
      tuft = noise(at(q, 0.4), 6) - 0.5;
    return over(
      tone(h.light * 1.05 + lift + hair * strong * 2 + tuft * strong),
      [255, 246, 255],
      0.2 * smooth(0.55, 1, h.edge) * smooth(-0.2, 0.7, h.seen.y),
    );
  };
}
export { blend, clamp, noise, rgb, rough, smooth, tones, type Rgb };
