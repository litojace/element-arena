// In the harness page: where a limb of Inkpurr in his pot is see-through past
// his body. A limb melts into him at its joint; that must stay over him, or
// the scene shows through between the two (28 Dec, his ears).
import { potBuild } from "../../apps/client/src/boss-redesign/inkpurr-pot/build";
import page from "../../apps/client/src/boss-redesign/painted/inkpurr-pot.json";
import pictureUrl from "../../apps/client/src/boss-redesign/painted/inkpurr-pot.webp?url";
import { BOARD, alphaOf, placed, shipped, type Pose } from "./inkpurr-drawn";

const LIMB = /^(ear[LR]|paw[LR]|tail)$/,
  SOLID = /^(body|pot|potFront|lid)$/;
/** Between these an ink pixel is see-through (of 255)... */
const CLEAR = 30,
  FULL = 225;
/** ...and an edge is no wider than this; a fade is. */
const EDGE = 4;
/** Pixels to a unit. */
const FINE = 3;

/** Each limb's see-through part past his body, in his square units, pose by pose. */
export async function softPastHim(poses: Pose[]) {
  const him = await shipped(potBuild, page, pictureUrl),
    found: { limb: string; pose: Pose; units: number }[] = [];
  for (const pose of poses) {
    const placements = placed(him, pose),
      body = alphaOf(
        him,
        placements.filter((p) => SOLID.test(p.key)),
        FINE,
      );
    for (const limb of placements.filter((p) => LIMB.test(p.key))) {
      const own = alphaOf(him, [limb], FINE),
        soft = (at: number) => own(at) > CLEAR && own(at) < FULL;
      let count = 0;
      for (let y = EDGE; y < BOARD - EDGE; y++)
        for (let x = EDGE; x < BOARD - EDGE; x++) {
          const at = y * BOARD + x;
          if (
            soft(at) &&
            body(at) < FULL &&
            soft(at - EDGE) &&
            soft(at + EDGE) &&
            soft(at - EDGE * BOARD) &&
            soft(at + EDGE * BOARD)
          )
            count++;
        }
      if (count) found.push({ limb: limb.key, pose, units: count / FINE ** 2 });
    }
  }
  return found;
}
