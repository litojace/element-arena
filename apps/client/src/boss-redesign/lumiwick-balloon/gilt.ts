// What a gilded one wears: its red gores in gold leaf, broad enough to read on
// a phone, and a gold cord down every seam. It lies over the paper of every
// chapter.
import type { Ctx } from "../kit/brush";
import { smooth, type Paint, type Rgb } from "../kit/color";
import { blend } from "../kit/solid";
import { added, litIn, metal } from "../own-kit/light";
import { paintField } from "../own-kit/march";
import { toSeam } from "./cloth";
import { BRASS } from "./palette";
import {
  FOOT,
  VIEWS,
  angleOf,
  balloonIn,
  goreAt,
  ridgeAt,
  type Fill,
} from "./shape";

/** Leaf is warmer than the brass of its hoop. */
const LEAF: Rgb = [255, 178, 24];
export function paintGilt(ctx: Ctx, view: number, fill: Fill) {
  const litBy = litIn(VIEWS[view]),
    skin = balloonIn(fill);
  paintField(ctx, skin, VIEWS[view], (hit): Paint => {
    const { y } = hit.p,
      { turn, gore, off } = goreAt(angleOf(view, fill, hit.p)),
      seam = toSeam(turn, off, ridgeAt(fill, y)),
      cord = smooth(3, 1.8, seam),
      leaf =
        Math.abs(gore) >= 2 && gore % 2 === 0
          ? smooth(0.46, 0.42, Math.abs(off)) * smooth(FOOT + 24, FOOT + 30, y)
          : 0,
      gold = blend(metal(BRASS, hit, litBy(hit, skin)), LEAF, leaf * 0.45),
      // Bright along its middle, dark where it meets the paper.
      round = Math.max(
        smooth(3, 0.6, seam),
        leaf * smooth(0.5, 0.1, Math.abs(off)),
      ),
      [r, g, b] = added(
        blend(gold, [120, 58, 10], 0.5 * (1 - round)),
        [255, 226, 130],
        round * 0.5,
      );
    return [r, g, b, Math.max(cord, leaf)];
  });
}
/** How much warmer the fire shows through it. */
export const GILT_GLOW = 0.12;
const DEEP = 0xf6b082,
  WARM = 0xffefcf;
/** Its paper and ribbons turn deeper, so the gold stands out on them. */
export const giltTint = (piece: string) =>
  /^(cloth|hold|trail)_/.test(piece) ? DEEP : WARM;
