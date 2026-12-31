// What Tidelotl holds and wears on its poster, made to be read from afar: a
// child's beach spade with its broad blade to us, and a pearl with a pearl's
// sheen. Its rig lays them where it always does.
import { blend } from "../../../apps/client/src/boss-redesign/kit/solid";
import {
  smooth,
  type Rgb,
} from "../../../apps/client/src/boss-redesign/kit/color";
import {
  vec,
  type Vec,
  type View,
} from "../../../apps/client/src/boss-redesign/kit/view";
import {
  ball,
  flow,
  limb,
  type Field,
} from "../../../apps/client/src/boss-redesign/solids/field";
import type { Part } from "../../../apps/client/src/boss-redesign/solids/scene";
import { GRIP } from "../../../apps/client/src/boss-redesign/tidelotl-castle/crab";
import {
  stuff,
  toyOf,
} from "../../../apps/client/src/boss-redesign/tidelotl-castle/materials";
import type { Materials } from "../../../apps/client/src/boss-redesign/tidelotl-castle/palette";
import { PEARL_R } from "../../../apps/client/src/boss-redesign/tidelotl-castle/shape";

/** How far the spade leans back in the claw, as the rig's own does. */
const LEAN = 0.62;
/** Its blade: the middle of it up the shaft, half its width and length, how thick. */
const BLADE = { y: 66, wide: 27, long: 32, thick: 3.6 },
  /** How round its shoulders are, and its far end. */
  ROUND = { shoulder: 11, end: 25 };
/** Its broad blade, dished a little, its rim turned up at us. */
const blade: Field = (x, y, z) => {
  const up = y - BLADE.y,
    round = up > 0 ? ROUND.end : ROUND.shoulder,
    a = Math.abs(x) - BLADE.wide + round,
    b = Math.abs(up) - BLADE.long + round,
    flat =
      Math.hypot(Math.max(a, 0), Math.max(b, 0)) +
      Math.min(0, Math.max(a, b)) -
      round,
    deep = Math.abs(z - 5 * smooth(-14, 0, flat)) - BLADE.thick;
  return (
    (Math.hypot(Math.max(flat + 3, 0), Math.max(deep + 3, 0)) +
      Math.min(0, Math.max(flat + 3, deep + 3)) -
      3) *
    0.8
  );
};
/** The spade in the claw, its blade's face to the eye. */
export function beachSpade(m: Materials, view: View): Part {
  const toy = toyOf(m),
    [c, s] = [Math.cos(LEAN), Math.sin(LEAN)],
    across = view.turn(vec(1, 0, 0)).x,
    ahead = view.turn(vec(0, -s, c)).x,
    long = Math.hypot(across, ahead),
    [wide, deep] = [across / long, ahead / long],
    own = (x: number, y: number, z: number): Vec => {
      const b = y - GRIP.y,
        d = z - GRIP.z,
        along = x - GRIP.x,
        back = d * c + b * s;
      return vec(
        along * wide + back * deep,
        b * c - d * s,
        back * wide - along * deep,
      );
    },
    whole = flow([
      [limb(vec(0, -36, 0), vec(0, 40, 0), 5, 5), 0.1],
      [limb(vec(-12, -38, 0), vec(12, -38, 0), 5.4, 5.4), 3],
      [blade, 3],
      // The ridge the shaft runs out in.
      [limb(vec(0, 36, 2), vec(0, 78, 1), 5.4, 2), 3],
    ]);
  return {
    name: "spade",
    field: (x, y, z) => {
      const q = own(x, y, z);
      return whole(q.x, q.y, q.z);
    },
    ink: m.ink.toy,
    paint: (_, lit) => toy(lit, -0.1),
  };
}

const NACRE: Record<"shade" | "body" | "light" | "rose" | "sky" | "sea", Rgb> =
  {
    shade: [150, 138, 196],
    body: [232, 222, 244],
    light: [255, 252, 246],
    rose: [255, 178, 206],
    sky: [168, 208, 255],
    sea: [176, 246, 236],
  };
/** The way to the sun as the poster has it, on the picture. */
const SUNWARD = { x: 0.5, y: 0.64, z: 0.58 };
/** The pearl on its brow: rose into blue round it, one crisp light, the sea's own light from below. */
export const sheenPearl = (m: Materials): Part => ({
  name: "pearl",
  field: ball(vec(0, 0, 0), vec(PEARL_R, PEARL_R, PEARL_R)),
  ink: m.ink.pearl,
  paint({ seen }) {
    const { x, y, z } = seen,
      sun = x * SUNWARD.x + y * SUNWARD.y + z * SUNWARD.z,
      edge = 1 - z;
    let c = blend(NACRE.shade, NACRE.body, smooth(-0.35, 0.45, sun));
    c = blend(c, NACRE.light, smooth(0.4, 0.95, sun));
    c = blend(
      c,
      NACRE.rose,
      0.75 * smooth(0.12, 0.5, edge) * smooth(0.5, -0.5, x - y),
    );
    c = blend(
      c,
      NACRE.sky,
      0.7 * smooth(0.12, 0.5, edge) * smooth(0, 0.8, x - y * 0.4),
    );
    c = blend(
      c,
      NACRE.sea,
      0.8 * smooth(0.55, 0.95, edge) * smooth(-0.35, -0.8, y),
    );
    return blend(c, [255, 255, 255], smooth(0.955, 0.972, sun));
  },
});

/** Driftwood, dark enough to show against the foam. */
const WOOD = ["#3d2012", "#6d3f22", "#99653a", "#c99a62"] as const;
/** Its flag's pole over the merlons, from the top of the rig's own. */
export const driftMast = (m: Materials): Part => ({
  name: "mast",
  field: limb(vec(0, 1, 0), vec(0, -27, 0), 3.2, 3.4),
  ink: m.ink.sand,
  paint: (() => {
    const wood = stuff(WOOD, { hard: 0.4, soft: 0.2 });
    return (_, lit) => wood(lit);
  })(),
});
