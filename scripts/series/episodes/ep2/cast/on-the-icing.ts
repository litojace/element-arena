/** Where the chestnut goes on the small cake, and how far off it is while a paw
 *  still carries it there. */
import { ART_IN_RIG, RIG_TALL } from "../../../engine/rig-size";
import { BARE_CAKE, BENCH } from "../kitchen-map";
import type { Place } from "../kitchen/lens";
import type { Aside } from "./paw-onto";

/** Where it lands: the middle of the cake's top as it is drawn, whose foot is
 *  what stands on the bench. */
export const ON_THE_ICING: Place = {
  ...{ x: BARE_CAKE.x, y: BARE_CAKE.y },
  up: BENCH.tall + BARE_CAKE.tall - 0.012,
};
/** Its foot below its middle, in its own units, and those in meters. */
export const NUT_FOOT = 7,
  NUT_UNIT = ART_IN_RIG / RIG_TALL;
/** How deep it goes in, in meters. */
export const DEEP = 0.021;

/** Its middle, its foot `aside` from where it goes in, as one sees it who looks
 *  along the bench. */
export const overTheIcing = ({ right, up }: Aside): Place => ({
  ...{ x: ON_THE_ICING.x, y: ON_THE_ICING.y - right },
  up: ON_THE_ICING.up + NUT_FOOT * NUT_UNIT + up,
});
/** And back again. */
export const fromTheIcing = (middle: Place): Aside => ({
  right: ON_THE_ICING.y - middle.y,
  up: middle.up - ON_THE_ICING.up - NUT_FOOT * NUT_UNIT,
});
/** Pressed in. */
export const IN_THE_ICING = overTheIcing({ right: 0, up: -DEEP });
