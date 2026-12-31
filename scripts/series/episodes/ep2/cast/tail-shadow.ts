/** The shadow right under a tail where it lies on the ground: as long as the
 *  stretch that touches, and paler and paler as the tail goes up. */
import type { CharacterId } from "@arena/shared";
import { BODY_ART_IN_RIG, RIG_TALL, type Studio } from "../../../engine/studio";
import type { Placed } from "../../../engine/stage";
import { tailSide } from "../../../engine/tails";
import { groundUnder } from "../kitchen/ground-under";
import type { Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import { CM } from "../kitchen/surfaces";
import {
  liesNext,
  liesOn,
  lyingNow,
  shadowOfLying,
  type Lying,
} from "./tail-lies";

/** From a drawing's own units to cm in the room. */
const IN_CM = (BODY_ART_IN_RIG / RIG_TALL) * CM;

/** One cast's, from picture to picture: a shadow comes and goes with time. */
export function createTailShadows(studio: Studio) {
  const seen = new Map<
    CharacterId,
    { lying: Lying; facing: string; at: number }
  >();
  return {
    /** After a cut each lies as it is found. */
    forget: () => seen.clear(),
    /** After `p` is drawn with its tail at `t` seconds, its feet at `foot`. */
    under(p: Placed, foot: Place, t: number): InRoom[] {
      const { tails } = studio,
        last = tails?.drawn.findLast(({ who }) => who === p.id);
      if (!tails || !last || !p.tail || !Number.isFinite(last.ground.under))
        return [];
      const touches = liesOn(last.chain, last.ground.under),
        side = tailSide(last.facing),
        root =
          tails.tipOf(studio, p, p.tail).x -
          last.chain.at(-1)!.x * BODY_ART_IN_RIG * side,
        now = touches
          ? lyingNow(
              touches.long * IN_CM,
              (root / RIG_TALL) * CM + touches.middle * IN_CM * side,
            )
          : lyingNow(0, 0),
        was = seen.get(p.id),
        since = was ? Math.max(0, t - was.at) : 0,
        next = was ? liesNext(was.lying, now, since) : now,
        // (Turned round, its tail is on its other side: there at once.)
        lying =
          was && was.facing !== last.facing
            ? { ...now, lies: next.lies }
            : next;
      seen.set(p.id, { lying, facing: last.facing, at: t });
      const at = { ...foot, up: groundUnder(foot) },
        { dark, size } = shadowOfLying(lying, (foot.up - at.up) * CM),
        along = lying.along / CM;
      if (dark <= 0) return [];
      return [
        {
          whose: `${p.id}'s tail`,
          ...{ at, shadow: size, dark },
          shadowAt: ({ looks }) =>
            looks === "wall"
              ? { ...at, x: at.x + along }
              : { ...at, y: at.y - along },
          ...{ surfaces: () => [], lights: [] },
        },
      ];
    },
  };
}
