// What both ideas for Prismell share: its pearl body on a frilled foot.
import type { Ctx } from "../../../../apps/client/src/boss-redesign/kit/brush";
import {
  smooth,
  type Rgb,
} from "../../../../apps/client/src/boss-redesign/kit/color";
import { rough } from "../../../../apps/client/src/boss-redesign/kit/noise";
import {
  blend,
  tones,
} from "../../../../apps/client/src/boss-redesign/kit/solid";
import { vec } from "../../../../apps/client/src/boss-redesign/kit/view";
import { ball, flow, limb, type Field } from "../../inkpurr-ideas/field";
import type { Hit } from "../../inkpurr-ideas/march";
import type { EyeColors } from "../shared/face";
import { finished, type Lit } from "../shared/light";
import { paintPart } from "../shared/paint";

export const LINE = "#33175c";
const PEARL = tones(["#7a5cb4", "#a78bd9", "#d3bff0", "#f1e6fb", "#fffaff"]);
const BLUSH: Rgb = [255, 176, 208],
  SKY: Rgb = [176, 214, 255];
export const EYES: EyeColors = {
  line: LINE,
  iris: ["#4b1f9c", "#8a4be0", "#ff9be0"],
  pupil: "#200a45",
  lid: "#b99ae6",
  crease: "#ecdcff",
};
/** The skirt it glides on: a flat foot, its edge in ruffles. */
const skirt: Field = (x, y, z) => {
  const a = Math.atan2(x, z),
    k = 1 + 0.045 * Math.sin(a * 17),
    lift = 2.2 * Math.sin(a * 17 + 0.9);
  return (
    ball(vec(0, 8, 10), vec(82, 9, 60))(
      x / k,
      y - lift * smooth(46, 74, Math.hypot(x, z)),
      z / k,
    ) * 0.75
  );
};
/** Its pearl skin, mottled like nacre, rosy and blue where it turns away. */
export function pearl(hit: Hit, lit: Lit): Rgb {
  const spots = rough({
      x: hit.p.x * 0.11,
      y: hit.p.y * 0.11,
      z: hit.p.z * 0.11,
    }),
    c = finished(PEARL, lit, {
      soft: 0.45,
      // The foot is matte: a glint on every ruffle would only be noise.
      hard: 0.85 * smooth(44, 60, hit.p.y),
      rim: blend(SKY, BLUSH, smooth(-0.5, 0.5, hit.seen.x)),
      back: 0.55,
    });
  return blend(c, PEARL(lit.light - 0.18), smooth(0.56, 0.7, spots) * 0.45);
}
export const HEAD = { x: 0, y: 92, z: 48 };
/** `size`: its head's, of the usual. */
export const bodyOf = (size = 1): Field => {
  const cheek = (side: number) =>
    ball(
      vec(27 * side * size, HEAD.y - 14 * size, HEAD.z + 8),
      vec(27 * size, 24 * size, 32 * size),
    );
  return flow([
    [skirt, 0.1],
    [ball(vec(0, 14, 6), vec(50, 13, 44)), 14],
    [limb(vec(0, 34, 6), vec(0, 66, 30), 29, 27), 26],
    [ball(vec(0, HEAD.y, HEAD.z), vec(55 * size, 46 * size, 46 * size)), 14],
    [cheek(1), 12],
    [cheek(-1), 12],
  ]);
};
export const paintSkin = (
  ctx: Ctx,
  field: Field,
  root?: { x: number; y: number; r: number },
) => paintPart(ctx, field, pearl, { line: LINE, root, feel: 1.5 });
