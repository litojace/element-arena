// B: a telephone's cord. A real spring of shaded turns, a ridged rubber cone at
// the hem, and a chubby jack to stand on: a rubber grip and a brass tip.
import { lerp, smooth } from "../../kit/color";
import type { Beside, CordLook, Reach } from "./along";
import { finished, metal } from "../light";
import { BRASS, INKS } from "../palette";
import { coneAt, inCone, moldedAt } from "./fittings";

/** The spring: how far its wire runs from its middle, the wire, and a turn. */
const SPRING = { wide: 5.9, wire: 2.5, turn: 9.6 };
const OUTER = SPRING.wide + SPRING.wire,
  CONE = 13.5;
/** From its end: its grip, and the brass that sticks out of it. */
const GRIP = 26,
  TIP = 9;

const inSpring = ({ run, left }: Beside, reach: Reach) =>
  left > GRIP && !inCone(run, reach);
function thickAt({ run, left }: Beside, reach: Reach) {
  if (left < TIP)
    // A jack's tip: a waist, then a round nose.
    return 6.6 - 2.4 * smooth(2.6, 0.8, Math.abs(left - 5));
  if (left < GRIP)
    return (
      lerp(9.8, 13.8, smooth(GRIP, 16, left)) -
      1.1 * smooth(1.5, 0.3, Math.abs(left - 18)) -
      5 * smooth(TIP + 4, TIP, left) ** 2
    );
  return coneAt(run, reach, CONE, OUTER);
}
export const COIL: CordLook = {
  thick: OUTER,
  laps: 3,
  field(at, z, reach) {
    const off = Math.hypot(at.side, z);
    if (!inSpring(at, reach))
      return (Math.hypot(off, at.past) - thickAt(at, reach)) * 0.8;
    const round = at.run / SPRING.turn - Math.atan2(at.side, z) / (2 * Math.PI),
      along = (round - Math.floor(round) - 0.5) * SPRING.turn,
      wire = Math.hypot(along, off - SPRING.wide, at.past) - SPRING.wire;
    return wire * 0.8;
  },
  skin(at, hit, lit, { pre, mood, reach }) {
    if (at.left < TIP) return metal(BRASS, hit, lit);
    if (!inSpring(at, reach)) return moldedAt(pre, lit);
    const tone = INKS[pre].jelly[mood],
      deep = smooth(
        OUTER - 0.4,
        SPRING.wide - 0.2,
        Math.hypot(at.side, hit.p.z),
      );
    return finished(
      tone,
      { ...lit, light: (0.12 + lit.light * 0.84) * (1 - deep * 0.55) },
      { soft: 0.5, rim: tone(0.85), back: 0.25 * (1 - deep) },
    );
  },
};
