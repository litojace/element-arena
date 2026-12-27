// The cat's head, shared by both ideas: broad and low, with wide ears and a
// tuft of ink on each cheek; and its sleepy, pleased face.
import type { Ctx } from "../../../apps/client/src/boss-redesign/kit/brush";
import {
  smooth,
  type Rgb,
} from "../../../apps/client/src/boss-redesign/kit/color";
import {
  vec,
  type Vec,
  type View,
} from "../../../apps/client/src/boss-redesign/kit/view";
import {
  blush,
  paintEye,
  paintMuzzle,
  paintWhisker,
  type EyeLook,
} from "./features";
import { ball, flow, limb, mirrored, type Field } from "./field";
import type { Hit } from "./march";
import { INK } from "./wet-ink";

const ear: Field = limb(vec(47, 188, 6), vec(76, 238, -2), 25, 1.6);
const cheek: Field = flow([
  [ball(vec(48, 147, 18), vec(32, 25, 28)), 0.1],
  // A tuft that has run to a point.
  [limb(vec(64, 143, 14), vec(93, 129, 6), 12, 1.8), 14],
]);
/** Ink running down over the skin, a bead at its end: from, to, how thick. */
const trickle = (a: Vec, b: Vec, r: number): [Field, number][] => [
  [limb(a, b, r * 0.7, r), 5],
  [ball(b, vec(r * 1.7, r * 2.1, r * 1.5)), 4],
];
/** Under a tuft of the cheek: a drop about to fall. */
const hanging = (side: number, down: number): [Field, number][] => [
  [limb(vec(89 * side, 131, 6), vec(91 * side, 131 - down, 6), 4.4, 2), 7],
  [ball(vec(91 * side, 128 - down, 6), vec(4.6, 6, 4.6)), 3],
];
const DRIPS = [
  // Off the ears, down the sides of the head.
  ...trickle(vec(-74, 210, 6), vec(-79, 182, 20), 3),
  ...trickle(vec(76, 216, 2), vec(81, 196, 8), 2.6),
  ...hanging(-1, 13),
  ...hanging(1, 7),
];
/** Its parts, for a body to flow together. */
export const HEAD: [Field, number][] = [
  [ball(vec(0, 164, 12), vec(76, 46, 54)), 16],
  [cheek, 12],
  [mirrored(cheek), 12],
  [ear, 9],
  [mirrored(ear), 9],
  [ball(vec(0, 141, 60), vec(24, 14, 12)), 14],
  ...DRIPS,
];
/** Inside an ear the ink is thin and lets the sky through. */
export function earLight(hit: Hit, base: Rgb): Rgb {
  const side = Math.abs(hit.p.x),
    up = (hit.p.y - 190) / 44;
  if (up < -0.35 || up > 1 || hit.n.z < 0) return base;
  const mid = 51 + up * 23,
    half = 14 * (1 - Math.max(0, up) ** 1.3),
    k =
      Math.max(0, 1 - (Math.abs(side - mid) / half) ** 4) *
      smooth(-0.35, 0.3, up),
    inner = INK(0.6 + 0.3 * up),
    thin = [inner[0] + 50, inner[1] - 4, inner[2] - 14];
  return base.map((v, i) => v + (thin[i] - v) * k * 0.85) as Rgb;
}
const SLEEPY: EyeLook = {
  w: 20,
  h: 18,
  lid: 0.33,
  slant: -0.05,
  smile: 0.34,
  look: { x: 0.1, y: 0.12 },
  pupil: 0.36,
};
export function paintFace(ctx: Ctx, view: View) {
  const at = (x: number, y: number, z: number) => view.at(vec(x, y, z));
  for (const side of [-1, 1]) {
    blush(ctx, at(54 * side, 143, 50), 15, 8.5);
    paintEye(ctx, at(34 * side, 164, 60), side, SLEEPY);
    const from = at(62 * side, 144, 44),
      whisker = (
        y: number,
        bend: number,
        x: number,
        drop: number,
        bead: number,
      ) =>
        paintWhisker(
          ctx,
          { x: from.x, y: from.y + y },
          { x: from.x + side * x * 0.55, y: from.y + y + bend },
          { x: from.x + side * x, y: from.y + y + drop },
          bead,
        );
    whisker(-5, -9, 52, -3, 2.8);
    whisker(5, -2, 46, 11, 2.4);
  }
  paintMuzzle(ctx, at(0, 147, 72), "smug");
}
