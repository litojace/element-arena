// The game's own solids, and what only the demos need beside them.
import { vec, type Vec } from "../../../apps/client/src/boss-redesign/kit/view";
import type { Field } from "../../../apps/client/src/boss-redesign/sculpt/field";

export * from "../../../apps/client/src/boss-redesign/sculpt/shapes";

/**
 * As the game's, but its bounds keep out of reach of the shade (scene.ts looks
 * 18 out): nearer, their edge shows as a line on what stands beside it.
 */
export const near = (at: Vec, r: number, field: Field): Field => {
  const slack = 20;
  return (x, y, z) => {
    const far = Math.hypot(x - at.x, y - at.y, z - at.z) - r;
    return far > slack ? far : field(x, y, z);
  };
};
/** Where a solid's front is at (x, y), `out` before it: for what sits on it. */
export const frontOf = (field: Field, x: number, y: number, out = 0): Vec => {
  let z = 160;
  while (field(x, y, z) > 0.4 && z > -120) z -= 0.4;
  return vec(x, y, z + out);
};
