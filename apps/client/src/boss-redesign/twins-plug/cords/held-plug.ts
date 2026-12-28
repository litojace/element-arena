// D: the first tentacles' sweep and curl, as an electric cord: smooth rubber, a
// ridged cone at the hem, and a small two-prong plug held up at the end.
import { lerp } from "../../kit/color";
import { finished } from "../light";
import { INKS } from "../palette";
import type { CordLook, Reach } from "./along";
import type { Curls } from "./curl";
import { coneAt, inCone, moldedAt } from "./fittings";
import { plugEnd } from "./plug-end";

const ROOT = 9.4,
  END = 6.2,
  CONE = 14.5;
const PLUG = plugEnd(0.74);
const thickAt = (s: number, run: number, reach: Reach) =>
  inCone(run, reach) ? coneAt(run, reach, CONE, ROOT) : lerp(ROOT, END, s);

export const HELD_PLUG: CordLook = {
  thick: ROOT,
  laps: 0,
  field: (at, z, reach) =>
    PLUG.has(at)
      ? PLUG.field(at, z)
      : (Math.hypot(at.side, at.past, z) - thickAt(at.s, at.run, reach)) * 0.8,
  skin(at, hit, lit, { pre, mood, reach }) {
    if (PLUG.has(at)) return PLUG.skin(at, hit, lit, pre);
    if (inCone(at.run, reach)) return moldedAt(pre, lit);
    const tone = INKS[pre].jelly[mood];
    return finished(
      tone,
      { ...lit, light: 0.1 + lit.light * 0.78 },
      { soft: 0.6, hard: 0.85, rim: tone(0.9), back: 0.3 },
    );
  },
};
export const HELD_CURLS: Curls = {
  long: 166,
  hang: 56,
  stiff: PLUG.long,
  limbs: {
    fz: [
      { aim: 28, falls: 54, turn: 212, late: 1.6 },
      { aim: 20, falls: 46, turn: 200, late: 1.5 },
      { aim: 82, falls: 88, turn: 214, late: 1.7 },
      { aim: 92, falls: 84, turn: 200, late: 1.6 },
    ],
    ck: [
      { aim: 41, falls: 62, turn: 210, late: 1.8 },
      { aim: 33, falls: 56, turn: 216, late: 1.7 },
      { aim: 96, falls: 90, turn: 216, late: 1.9 },
      { aim: 88, falls: 86, turn: 200, late: 1.8 },
    ],
  },
};
