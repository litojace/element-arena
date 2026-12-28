// E: a chandelier. Each limb is a slim cord that sweeps up like a lamp's arm and
// holds a round bulb, its filament a tiny bolt.
import { smooth } from "../../kit/color";
import { blend, tones } from "../../kit/solid";
import type { Pre } from "../../twins/shape";
import { added, finished, metal, type Tone } from "../light";
import { BRASS, INKS } from "../palette";
import type { Beside, CordLook, Reach } from "./along";
import type { Curls } from "./curl";
import { coneAt, inCone, moldedAt } from "./fittings";

const CORD = 6.2,
  CONE = 13;
/** From the end of its cord: the bulb's middle, how big it is, its screw base. */
const BULB = { r: 13.6, at: 3 },
  BASE = { from: 23, r: 8, thread: 3.4 };
/** Its warm or cool light, from its glass's shade to its heart. */
const GLASS: Record<Pre, Tone> = {
  fz: tones(["#e08a12", "#ffbe34", "#ffe27a", "#fff6c8", "#fffef2"]),
  ck: tones(["#3f7ade", "#72b4ff", "#aee0ff", "#e2f7ff", "#fbffff"]),
};
/** From the bulb's middle: how far along its cord's way, and off it. */
const inBulb = ({ left, past, side }: Beside) => ({
  up: (past > 0 ? past : -left) + BULB.at,
  side,
});
function bulb(at: Beside, z: number) {
  const { up, side } = inBulb(at),
    // A neck that narrows to its base.
    neck = up < 0 ? up * 0.8 : up;
  return Math.hypot(neck, side, z) - BULB.r;
}
const cordAt = (run: number, reach: Reach) =>
  inCone(run, reach) ? coneAt(run, reach, CONE, CORD) : CORD;
function stem(at: Beside, z: number, reach: Reach) {
  const off = Math.hypot(at.side, z),
    r =
      at.left < BASE.from
        ? BASE.r + 0.9 * Math.sin((at.left / BASE.thread) * Math.PI * 2)
        : cordAt(at.run, reach);
  return Math.hypot(off, at.past) - r;
}
/** The filament: a little bolt standing in the bulb. */
const BOLT = [
  [-3.4, 1.6],
  [1.4, -2.6],
  [0.2, 2.8],
  [7.2, -1.2],
];
function offFilament(up: number, side: number) {
  let best = Infinity;
  for (let i = 1; i < BOLT.length; i++) {
    const [a, b] = [BOLT[i - 1], BOLT[i]],
      [ux, uy] = [b[0] - a[0], b[1] - a[1]],
      t = Math.max(
        0,
        Math.min(
          1,
          ((up - a[0]) * ux + (side - a[1]) * uy) / (ux * ux + uy * uy),
        ),
      );
    best = Math.min(best, Math.hypot(up - a[0] - ux * t, side - a[1] - uy * t));
  }
  return best;
}
export const BULBS: CordLook = {
  thick: CORD,
  laps: 0,
  field: (at, z, reach) => Math.min(bulb(at, z), stem(at, z, reach)) * 0.75,
  skin(at, hit, lit, { pre, mood, reach }) {
    const { z } = hit.p;
    if (bulb(at, z) < stem(at, z, reach)) {
      const { up, side } = inBulb(at),
        glass = GLASS[pre],
        // Lit from inside: brightest at its heart, its glass deeper at the edge.
        glow = finished(
          glass,
          { ...lit, light: 0.95 - lit.edge * 0.75 + lit.light * 0.12 },
          { soft: 0.5, hard: 1 },
        ),
        off = offFilament(up, side),
        warm = added(glow, INKS[pre].spark, smooth(5, 0, off) * 0.5);
      return blend(
        warm,
        INKS[pre].jelly.calm(0.12),
        smooth(1.7, 0.9, off) * 0.85,
      );
    }
    if (at.left < BASE.from) return metal(BRASS, hit, lit);
    if (inCone(at.run, reach)) return moldedAt(pre, lit);
    const tone = INKS[pre].jelly[mood];
    return finished(
      tone,
      { ...lit, light: 0.06 + lit.light * 0.76 },
      { soft: 0.6, hard: 0.8, rim: tone(0.9), back: 0.3 },
    );
  },
};
export const BULB_CURLS: Curls = {
  long: 148,
  hang: 52,
  stiff: 24,
  limbs: {
    fz: [
      { aim: 30, falls: 52, turn: 146, late: 1.4 },
      { aim: 22, falls: 44, turn: 128, late: 1.3 },
      { aim: 82, falls: 88, turn: 176, late: 2.5 },
      { aim: 92, falls: 84, turn: 172, late: 2.5 },
    ],
    ck: [
      { aim: 41, falls: 60, turn: 154, late: 1.6 },
      { aim: 33, falls: 54, turn: 152, late: 1.6 },
      { aim: 96, falls: 90, turn: 182, late: 2.6 },
      { aim: 88, falls: 85, turn: 172, late: 2.6 },
    ],
  },
};
