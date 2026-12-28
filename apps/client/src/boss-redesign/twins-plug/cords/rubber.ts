// The first cords: rubber with a ring every so often, a brass cuff and a bare
// copper end.
import { smooth } from "../../kit/color";
import { blend } from "../../kit/solid";
import type { CordLook } from "./along";
import { added, finished, metal } from "../light";
import { BRASS, COPPER, INKS } from "../palette";

const COPPER_FROM = 0.86,
  CUFF_FROM = 0.75,
  RINGS = 13;
/** Thinner toward its end. */
const thickAt = (s: number) => 10 - s * 3.4;

export const RUBBER: CordLook = {
  thick: 8.9,
  laps: 0,
  field: ({ s, side, past }, z) => Math.hypot(side, past, z) - thickAt(s),
  skin({ s }, hit, lit, { pre, mood }) {
    if (s > COPPER_FROM) {
      const c = metal(COPPER, hit, lit);
      // In a storm its bare end glows with what runs through it.
      return mood === "storm"
        ? added(c, INKS[pre].spark, smooth(COPPER_FROM, 1, s) * 0.55)
        : c;
    }
    const tone = INKS[pre].jelly[mood],
      ring = smooth(0.16, 0.05, Math.abs(((s * RINGS) % 1) - 0.5)),
      cuff = smooth(CUFF_FROM, CUFF_FROM + 0.015, s),
      light = 0.12 + lit.light * 0.74 - ring * 0.16 * (1 - cuff);
    return blend(
      finished(
        tone,
        { ...lit, light },
        { rim: tone(0.9), back: 0.3, soft: 0.4 },
      ),
      metal(BRASS, hit, lit),
      cuff,
    );
  },
};
