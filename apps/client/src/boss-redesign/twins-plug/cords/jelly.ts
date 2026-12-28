// C: the first Storm Twins' own tentacles. Their bell's jelly, thick at the
// root and thinner all the way to a rolled-up tip, a bolt running inside.
import { lerp, smooth } from "../../kit/color";
import { blend } from "../../kit/solid";
import { added, finished } from "../light";
import { INKS } from "../palette";
import type { Beside, CordLook } from "./along";
import type { Curls } from "./curl";

const ROOT = 13,
  TIP = 4.6;
const thickAt = (s: number) => lerp(ROOT, TIP, s);

/** The bolt: how long its zigs are, of its limb's thickness, and how wide. */
const ZIG = 1.05,
  WIDE = 0.5;
const jag = (n: number) => Math.abs(Math.sin(n * 91.7) * 43.3) % 1;
/** Zigs passed by a share of the limb: shorter as it thins. */
const zigsTo = (s: number, whole: number) =>
  (whole / ((ROOT - TIP) * ZIG)) * Math.log(ROOT / thickAt(s));
/** How far a point is from the bolt's middle line, in the sheet's units. */
function offBolt({ s, side, run, left }: Beside) {
  const at = zigsTo(s, run + left),
    n = Math.floor(at),
    corner = (k: number) => (k % 2 ? 1 : -1) * (0.45 + jag(k) * 0.55) * WIDE,
    r = thickAt(s),
    line = lerp(corner(n), corner(n + 1), at - n),
    slope = (corner(n + 1) - corner(n)) / ZIG;
  return (Math.abs(side / r - line) * r) / Math.hypot(1, slope);
}
export const JELLY: CordLook = {
  thick: ROOT,
  laps: 0,
  field: ({ s, side, past }, z) =>
    (Math.hypot(side, past, z) - thickAt(s)) * 0.9,
  skin(at, _, lit, { pre, mood }) {
    const { jelly, spark } = INKS[pre],
      tone = jelly[mood],
      off = offBolt(at),
      thin = lerp(1, 0.6, at.s),
      // Jelly lets the light through: its shade is never deep.
      body = finished(
        tone,
        { ...lit, light: 0.2 + lit.light * 0.66 },
        { soft: 0.55, hard: 0.7, rim: tone(0.95), back: 0.45 },
      ),
      lit1 = added(body, tone(0.92), smooth(6.5 * thin, 0, off) * 0.75);
    return blend(lit1, spark, smooth(1.9 * thin, 0.9 * thin, off));
  },
};
export const JELLY_CURLS: Curls = {
  long: 162,
  hang: 56,
  limbs: {
    fz: [
      { aim: 30, falls: 56, turn: 296, late: 1.7 },
      { aim: 22, falls: 48, turn: 290, late: 1.6 },
      { aim: 82, falls: 88, turn: 300, late: 1.7 },
      { aim: 92, falls: 84, turn: 302, late: 1.9 },
    ],
    ck: [
      { aim: 43, falls: 64, turn: 290, late: 1.9 },
      { aim: 35, falls: 58, turn: 304, late: 2 },
      { aim: 98, falls: 90, turn: 304, late: 2 },
      { aim: 88, falls: 84, turn: 300, late: 2 },
    ],
  },
};
