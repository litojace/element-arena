/** A tail on the ground has no shadow of its own: the one at its champion's feet
 *  reaches out to it, softly (owner, 1 Jan). This is how far, from picture to
 *  picture. */
import type { CharacterId } from "@arena/shared";
import { BODY_ART_IN_RIG, RIG_TALL, type Studio } from "../../../engine/studio";
import type { Placed } from "../../../engine/stage";
import { tailSide } from "../../../engine/tails";
import { groundUnder } from "../kitchen/ground-under";
import type { Place } from "../kitchen/lens";
import { CM } from "../kitchen/surfaces";
import { reachFor, reachNext } from "./shadow-reach";

/** From a drawing's own units to cm in the room. */
const IN_CM = (BODY_ART_IN_RIG / RIG_TALL) * CM;

/** One cast's, from picture to picture: it comes and goes with time. */
export function createTailShadows(studio: Studio) {
  const seen = new Map<
    CharacterId,
    { reaches: number; facing: string; at: number }
  >();
  return {
    /** After a cut each lies as it is found. */
    forget: () => seen.clear(),
    /** After `p` is drawn with its tail at `t` seconds, its feet at `foot`: how
     *  far the feet's shadow, `wide` cm by itself, reaches past its own rim to
     *  the picture's right, in cm; under 0 to the left. */
    reach(p: Placed, foot: Place, t: number, wide: number): number {
      const { tails } = studio,
        last = tails?.drawn.findLast(({ who }) => who === p.id);
      if (!tails || !last || !p.tail || !Number.isFinite(last.ground.under))
        return 0;
      const { chain, ground, facing } = last,
        side = tailSide(facing),
        root =
          tails.tipOf(studio, p, p.tail).x -
          chain.at(-1)!.x * BODY_ART_IN_RIG * side,
        over = {
          out:
            (root / RIG_TALL) * CM +
            Math.max(...chain.map(({ x }) => x)) * IN_CM * side,
          gap:
            Math.min(...chain.map(({ y, half }) => ground.under - y - half)) *
            IN_CM,
        },
        now = reachFor(over, wide / 2, (foot.up - groundUnder(foot)) * CM),
        was = seen.get(p.id),
        // (Turned round, its tail is on its other side: there at once.)
        reaches =
          was?.facing === facing
            ? reachNext(was.reaches, now, Math.max(0, t - was.at))
            : now;
      seen.set(p.id, { reaches, facing, at: t });
      return reaches;
    },
  };
}
