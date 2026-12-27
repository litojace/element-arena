import { line } from "../../../../champion-redesign/kit";
import type { WingCaps } from "../../wing-caps";
import { BROWN, INK, LEMON, LOTUS, SHADE } from "./cloth";

/** The gown's sleeves: its two inner ones show at their open ends. */
export const SLEEVES: WingCaps = {
  cloth: BROWN,
  ink: INK,
  shade: SHADE,
  edged: (hem) =>
    line(hem, LOTUS.deep, 11) +
    line(hem, LOTUS.base, 10) +
    line(hem, LEMON.deep, 6.6) +
    line(hem, LEMON.base, 5.8),
};
