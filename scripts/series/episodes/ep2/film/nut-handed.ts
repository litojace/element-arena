/** Where Cindrake's bitten chestnut is seen in a frame, in its paw or on the
 *  small cake (continuity/handed.ts): in the paw only while that stays on a
 *  spot of the place, for where it is else the rig alone can tell. */
import type { HandedThing } from "../../../continuity/handed";
import { nutOnPaw } from "../cast/held-nut";
import { IN_THE_ICING, ON_THE_ICING } from "../cast/on-the-icing";
import { asideOf, plus, type Aside } from "../cast/paw-onto";
import { lands, type Lens, type Place } from "../kitchen/lens";
import type { DrawnAt } from "./drawn-at";

const NUT = "the chestnut",
  HOLDER = "cindrake";

/** In the picture, from the middle of the cake's icing (the lens may move), in
 *  heights of one who stands there. */
function seenAt(lens: Lens, place: Place, aside?: Aside) {
  const { x, y, size } = lands(lens, place),
    { right = 0, up = 0 } = aside ?? {},
    icing = lands(lens, ON_THE_ICING);
  return {
    ...{ x: (x + right * size - icing.x) / icing.size, y: 0 },
    up: (icing.y - y + up * size) / icing.size,
  };
}

export function nutHanded({ actors, things, lens }: DrawnAt): HandedThing[] {
  const cake = things.find(({ made }) => made === "ready.nutOnCake");
  if (cake)
    return [
      {
        who: NUT,
        at: seenAt(lens, cake.at ?? IN_THE_ICING),
        ...(cake.at ? { heldBy: HOLDER } : {}),
      },
    ];
  const holder = actors.find(({ id }) => id === HOLDER),
    arm = holder?.arms?.find(({ nut }) => nut);
  if (!holder || !arm?.nut) return [];
  const { nut, rests } = arm;
  return [
    {
      ...{ who: NUT, heldBy: HOLDER },
      ...(rests && rests.much === 1
        ? {
            at: seenAt(
              lens,
              holder.at,
              plus(asideOf(rests.on), nutOnPaw(HOLDER, nut)),
            ),
          }
        : {}),
    },
  ];
}
