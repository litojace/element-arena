// What a gilded twin wears: a gold trim along its bell's scallops, a cloud of
// spun gold, and gold lightning. Crackle keeps its deep-sea blue under them.
import type { Ctx } from "../kit/brush";
import { rgb, smooth, type Paint, type Ramp } from "../kit/color";
import { goldLeaf } from "../kit/gold";
import { paintLathe } from "../kit/lathe";
import type { TubeSkin } from "../kit/tube";
import { strandAt } from "./knot";
import { bellOf, crestAt, FRONT, type Pre } from "./shape";

export const RIM_BOX: [number, number, number, number] = [-52, 2, 52, 40];
const GOLD: Ramp = ["#7a3d08", "#c47a16", "#f4b52c", "#ffe07c", "#fffbe2"];
export const GOLD_LINE = "#6b3208";
const INK = rgb(GOLD_LINE);
const CLEAR: Paint = [0, 0, 0, 0];
const metal = goldLeaf(GOLD);

/** How wide the trim is, its dark line, and the bead on each scallop. */
const TRIM = 5.2,
  LINE = 1.1,
  BEAD = 3.7;
export function paintRim(ctx: Ctx, pre: Pre) {
  const shape = bellOf(pre);
  paintLathe(ctx, shape, FRONT, (at) => {
    if (at.within) return CLEAR;
    const above = at.p.y - shape.hem!(at.around),
      { off, middle } = crestAt(pre, at.p, at.around),
      bead = Math.hypot(off, at.p.y - middle - TRIM - 1.5);
    if (bead < BEAD) return metal(at, 0.4 - 0.5 * (bead / BEAD) ** 3);
    if (above < TRIM)
      return metal(at, 0.34 - 0.42 * Math.abs(above / TRIM - 0.55) * 2);
    return bead < BEAD + LINE || above < TRIM + LINE
      ? [INK[0], INK[1], INK[2], 0.85]
      : CLEAR;
  });
}
/** The cloud on its crown, spun of gold. */
export const spunGold = (at: TubeSkin): Paint =>
  metal(
    at,
    0.14 * smooth(0.4, 1, at.s) - 0.3 * strandAt(at.around, at.s) + 0.06,
  );

/** Honey under gold turns deeper, for the gold to stand out on it. */
const AMBER = 0xffc987,
  WHITE = 0xffffff;
/** Gold lightning, not orange, over the blue. */
const YELLOW = 0xffe98a;
const ITS_JELLY = /^fz_(bell|frill|tent)/,
  BOLTS = /_veins_/;
/** The color a gilded one's piece is seen through. */
export const giltTint = (piece: string) =>
  ITS_JELLY.test(piece) ? AMBER : BOLTS.test(piece) ? YELLOW : WHITE;
