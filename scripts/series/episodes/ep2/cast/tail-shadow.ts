/** The shadow right under a tail where it lies on the ground: as long as the
 *  stretch that touches, and paler and paler as the tail goes up. */
import { BODY_ART_IN_RIG, RIG_TALL, type Studio } from "../../../engine/studio";
import type { Placed } from "../../../engine/stage";
import { tailSide } from "../../../engine/tails";
import { groundUnder } from "../kitchen/ground-under";
import type { Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import { CM } from "../kitchen/surfaces";
import { liesOn, shadowOfLying } from "./tail-lies";

/** After `p` is drawn with its tail, its feet at `foot`. */
export function shadowOfTail(studio: Studio, p: Placed, foot: Place): InRoom[] {
  const { tails } = studio,
    last = tails?.drawn.findLast(({ who }) => who === p.id);
  if (!tails || !last || !p.tail || !Number.isFinite(last.ground.under))
    return [];
  const lies = liesOn(last.chain, last.ground.under);
  if (!lies) return [];
  const side = tailSide(last.facing),
    root =
      tails.tipOf(studio, p, p.tail).x -
      last.chain.at(-1)!.x * BODY_ART_IN_RIG * side,
    along = (root + lies.middle * BODY_ART_IN_RIG * side) / RIG_TALL,
    at = { ...foot, up: groundUnder(foot) },
    { dark, size } = shadowOfLying(
      ((lies.long * BODY_ART_IN_RIG) / RIG_TALL) * CM,
      (foot.up - at.up) * CM,
    );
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
}
