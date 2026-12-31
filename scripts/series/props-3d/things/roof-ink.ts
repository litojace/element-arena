/** What episode 3's loose things share: the roof's black ink, and cm to a unit
 *  of its drawings (the box's). */
import { BOX } from "../../props/box-size";

/** How wide the box is with its lid, in cm. */
const BOX_WIDE = 63;
export const ROOF_UNIT = BOX_WIDE / (2 * (BOX.half + BOX.over));
export const roofInk = (wide: number, inner = 0.7 * wide) => ({
  ...{ color: "#0d0d0f", wide, inner },
});
