// In the harness page: how much of the real Inkpurr's shadow shows past him,
// by where it falls. The raid is "find the one with a shadow", so a new
// design may never show less of it than the first 2.0 one did.
import { INKPURR_A } from "../../apps/client/src/boss-redesign/inkpurr/design-a";
import { potBuild } from "../../apps/client/src/boss-redesign/inkpurr-pot/build";
import firstPage from "../../apps/client/src/boss-redesign/painted/inkpurr-a.json";
import firstUrl from "../../apps/client/src/boss-redesign/painted/inkpurr-a.webp?url";
import potPage from "../../apps/client/src/boss-redesign/painted/inkpurr-pot.json";
import potUrl from "../../apps/client/src/boss-redesign/painted/inkpurr-pot.webp?url";
import {
  BOARD,
  alphaOf,
  placed,
  shipped,
  type Pose,
  type Shipped,
} from "./inkpurr-drawn";

/** Half there or more (of 255). */
const THERE = 128;
/** Pixels to a unit: the longest shadow fits the board. */
const FINE = 1.3;

function shown(him: Shipped, pose: Pose, falls: number) {
  const parts = placed(him, pose, {
      dx: Math.cos(falls),
      dy: Math.sin(falls),
      alpha: 1,
    }),
    shadow = alphaOf(
      him,
      parts.filter((p) => /^shadow/.test(p.key)),
      FINE,
    ),
    // The shadow lies over the pool; all else of him stands before it.
    over = alphaOf(
      him,
      parts.filter((p) => !p.glow && !/^(shadow|puddle)/.test(p.key)),
      FINE,
    );
  let count = 0;
  for (let at = 0; at < BOARD * BOARD; at++)
    if (shadow(at) > THERE && over(at) < THERE) count++;
  return Math.round(count / FINE ** 2);
}
/** Square units of shadow seen, in the first 2.0 design and in the one in use. */
export async function shadowSeen(poses: Pose[], falling: number[]) {
  const first = await shipped(INKPURR_A.build, firstPage, firstUrl),
    pot = await shipped(potBuild, potPage, potUrl);
  return poses.flatMap((pose) =>
    falling.map((turn) => {
      const falls = (turn * Math.PI) / 180;
      return {
        facing: pose.facing,
        phase: pose.cue.phase,
        falls: turn,
        first: shown(first, pose, falls),
        now: shown(pot, pose, falls),
      };
    }),
  );
}
