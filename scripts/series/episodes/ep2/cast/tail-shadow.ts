/** The shadow right under a tail where it lies on the ground: as long as the
 *  stretch that touches, and gone as the tail goes up. */
import { BODY_ART_IN_RIG, RIG_TALL, type Studio } from "../../../engine/studio";
import type { Placed } from "../../../engine/stage";
import { tailSide } from "../../../engine/tails";
import type { Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import { CM } from "../kitchen/surfaces";
import { liesOn } from "./tail-lies";

/** How deep it is, and how far past what touches, in cm. */
const DEEP = 15,
  PAST = 7;

/** After `p` is drawn with its tail. */
export function shadowOfTail(studio: Studio, p: Placed, at: Place): InRoom[] {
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
    wide = ((lies.long * BODY_ART_IN_RIG) / RIG_TALL) * CM + PAST;
  return [
    {
      whose: `${p.id}'s tail`,
      ...{ at, shadow: [wide, DEEP] as const },
      shadowAt: ({ looks }) =>
        looks === "wall"
          ? { ...at, x: at.x + along }
          : { ...at, y: at.y - along },
      ...{ surfaces: () => [], lights: [] },
    },
  ];
}
