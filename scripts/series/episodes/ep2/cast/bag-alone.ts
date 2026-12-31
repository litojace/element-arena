/** The bag of chestnuts put down, and one nut that rolled out of it. */
import { airShadow } from "../kitchen/air-shadow";
import type { Picture } from "../../../engine/paint";
import { ART_IN_RIG, RIG_TALL } from "../../../engine/studio";
import { paintChestnuts, paintOneNut } from "../../../props/chestnuts";
import type { Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import { CM, standing } from "../kitchen/surfaces";

/** One of the drawings' units, in cm: as big as in Pyranda's arms. */
const UNIT = (ART_IN_RIG / RIG_TALL) * CM;
/** From the middle of its paper down to its foot, in its drawing's units. */
const BAG_FOOT = 14.4,
  NUT_FOOT = 7;
const onItsFoot = ({ canvas, x, y, w, h }: Picture, foot: number) => ({
  ...{ canvas, x: x * UNIT, y: (y - foot) * UNIT },
  ...{ w: w * UNIT, h: h * UNIT },
});
export async function paintBagAlone() {
  const bag = onItsFoot(await paintChestnuts(), BAG_FOOT),
    nut = onItsFoot(await paintOneNut(), NUT_FOOT);
  const stands =
    (art: typeof bag, shadow: InRoom["shadow"]) =>
    (at: Place): InRoom => ({
      ...{ at, shadow, lights: [] },
      throws: airShadow(at, shadow),
      surfaces: (lens) => [standing(lens, art, at)],
    });
  return { bag: stands(bag, [30, 20]), nut: stands(nut, [13, 8]) };
}
