// A: an old lamp's cord. Cloth woven in two colors, a ridged rubber cone where
// it leaves the bell, and a chubby
// little plug to stand on.
import { clamp, smooth, type Rgb } from "../../kit/color";
import { tones } from "../../kit/solid";
import type { Pre } from "../../twins/shape";
import type { Beside, CordLook, Reach } from "./along";
import { finished, type Lit, type Tone } from "../light";
import { INKS, type Mood } from "../palette";
import { coneAt, inCone, moldedAt } from "./fittings";
import { plugEnd } from "./plug-end";

const CORD = 7.3,
  CONE = 13.5;
const PLUG = plugEnd(1);
/** Threads to half a turn, and how long a crossing is. */
const THREADS = 2,
  CROSSING = 9.5;
const LINEN: Record<Pre, Tone> = {
  fz: tones(["#8a5a3a", "#c99a68", "#f1d9a8", "#fff3d2", "#fffdf2"]),
  ck: tones(["#5a6aa8", "#94a8dc", "#d3e0fa", "#f4f8ff", "#ffffff"]),
};

const thickAt = (run: number, reach: Reach) =>
  inCone(run, reach) ? coneAt(run, reach, CONE, CORD) : CORD;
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
    PLUG.has(at)
      ? PLUG.field(at, z)
      : (Math.hypot(at.side, at.past, z) - thickAt(at.run, reach)) * 0.8,
  skin(at, hit, lit, { pre, mood, reach }) {
    if (PLUG.has(at)) return PLUG.skin(at, hit, lit, pre);
    return inCone(at.run, reach)
      ? moldedAt(pre, lit)
      : clothAt(at, hit.p.z, lit, pre, mood);
  },
};
