import { clothFill } from "../../fabric";
import type { Piece, TailoredCostume } from "../../types";
import { WHITE } from "./cloth";
import { headwear } from "./headwear";
import { robe } from "./robe";
import { sleeves } from "./sleeves";

/** One leg of the white trousers, a hand's breadth of it past the robe. */
const trouser =
  (x: number): Piece =>
  (k) =>
    k.form(
      `M${x - 13} 150H${x + 13}Q${x + 15} 162 ${x + 14.6} 171Q${x} 174.6 ${x - 14.6} 171Q${x - 15} 162 ${x - 13} 150Z`,
      clothFill(k, "leg", WHITE, [x - 14, 158, x + 14, 166]),
      "",
    );
/**
 * Lumoth "Đèn Lồng Hội An": a lady of the Nguyễn court by lantern light, in a
 * gold áo nhật bình and a wide khăn vành. The wings come out behind it.
 */
export const LUMOTH: TailoredCostume = {
  ownCrest: true,
  dress(view) {
    const { dir } = view,
      [left, right] = dir === "left" ? [88, 112] : [83, 117];
    return {
      ...headwear(view),
      ...sleeves(view),
      legL: { over: trouser(left) },
      legR: { over: trouser(right) },
      body: { over: robe[dir] },
    };
  },
};
