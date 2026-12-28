// A: an old lamp's cord. Cloth woven in two colors, a ridged rubber cone where
// it leaves the bell, and a chubby little plug to stand on: a brass ring, a rubber boot, two prongs.
import { clamp, lerp, smooth, type Rgb } from "../../kit/color";
import { tones } from "../../kit/solid";
import type { Pre } from "../../twins/shape";
import type { Beside, CordLook, Reach } from "../cord";
import { rounded } from "../field";
import { finished, metal, type Lit, type Tone } from "../light";
import { BRASS, INKS, type Mood } from "../palette";
import { coneAt, inCone, moldedAt } from "./fittings";

const CORD = 7.3,
  CONE = 13.5;
/** From its end: where its boot starts, and the ring round its ankle. */
const BOOT = 20,
  RING = 5;
/** The boot's radius at its ankle and its toe. */
const ANKLE = 10.4,
  TOE = 14.8;
/** Its two prongs: how far off its middle, half as wide, and how far out. */
const PRONGS = { apart: 5.6, wide: 2.8, out: 8 };
/** Where the boot's face is, from its end. */
const FACE = 3;
/** Threads to half a turn, and how long a crossing is. */
const THREADS = 2,
  CROSSING = 9.5;
const LINEN: Record<Pre, Tone> = {
  fz: tones(["#8a5a3a", "#c99a68", "#f1d9a8", "#fff3d2", "#fffdf2"]),
  ck: tones(["#5a6aa8", "#94a8dc", "#d3e0fa", "#f4f8ff", "#ffffff"]),
};

function thickAt({ run, left }: Beside, reach: Reach) {
  if (left < BOOT)
    // It swells to the toe, a finger groove molded round its heel.
    return (
      lerp(ANKLE, TOE, smooth(BOOT, 9, left)) -
      1.1 * smooth(1.5, 0.3, Math.abs(left - 15.5))
    );
  if (left < BOOT + RING)
    // A bead of brass.
    return 8.8 + 2.4 * Math.sin(((left - BOOT) / RING) * Math.PI);
  return inCone(run, reach) ? coneAt(run, reach, CONE, CORD) : CORD;
}
/** How far past its end a point is: below zero, still beside it. */
const beyond = ({ left, past }: Beside) => (past > 0 ? past : -left);
function bootField(at: Beside, z: number, reach: Reach) {
  const out = beyond(at) + FACE,
    boot = rounded(Math.hypot(at.side, z) - thickAt(at, reach), out, 9);
  return Math.min(boot * 0.8, prongField(at, z));
}
/** Two flat blades out of its face, their ends round. */
function prongField(at: Beside, z: number) {
  const { apart, wide, out } = PRONGS,
    along = Math.abs(beyond(at) - (out - FACE) / 2) - (out + FACE) / 2 + wide,
    across = Math.abs(Math.abs(at.side) - apart);
  return (
    Math.hypot(across, Math.max(along, 0), Math.max(Math.abs(z) - 2, 0)) - wide
  );
}
/** The weave: threads both ways round, over and under by turns. */
function clothAt(
  { run, side }: Beside,
  z: number,
  lit: Lit,
  pre: Pre,
  mood: Mood,
): Rgb {
  const round = (Math.atan2(side, z) / Math.PI) * THREADS,
    a = run / CROSSING + round,
    b = run / CROSSING - round,
    over = (Math.floor(a) + Math.floor(b)) % 2 === 0,
    // Across the thread that is on top here: 0 its middle, 1 its edge.
    across = Math.abs((over ? a : b) - Math.floor(over ? a : b) - 0.5) * 2,
    // It dives under the next one at both ends.
    dive = Math.abs((over ? b : a) - Math.floor(over ? b : a) - 0.5) * 2,
    light = clamp(
      0.12 +
        lit.light * 0.8 -
        smooth(0.62, 1, across) * 0.26 -
        smooth(0.7, 1, dive) * 0.16,
    );
  return finished(
    over ? INKS[pre].jelly[mood] : LINEN[pre],
    { ...lit, light },
    { soft: 0.12 },
  );
}
export const BRAID: CordLook = {
  thick: CORD,
  laps: 0,
  field: (at, z, reach) =>
    at.left < BOOT
      ? bootField(at, z, reach)
      : (Math.hypot(at.side, at.past, z) - thickAt(at, reach)) * 0.8,
  skin(at, hit, lit, { pre, mood, reach }) {
    if (at.left < BOOT)
      return prongField(at, hit.p.z) < 0.1
        ? metal(BRASS, hit, lit)
        : moldedAt(pre, lit);
    if (at.left < BOOT + RING) {
      // Dark where it sits against the cloth and the rubber.
      const edge = Math.abs((at.left - BOOT) / RING - 0.5) * 2;
      return metal(BRASS, hit, {
        ...lit,
        light: lit.light * (1 - 0.7 * smooth(0.55, 1, edge)),
      });
    }
    return inCone(at.run, reach)
      ? moldedAt(pre, lit)
      : clothAt(at, hit.p.z, lit, pre, mood);
  },
};
