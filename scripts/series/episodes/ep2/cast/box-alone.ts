/** The box where nobody holds it: on the bench, its number to us. */
import type { Box } from "../../../props/box";
import type { Picture } from "../../../engine/paint";
import type { Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import { standing } from "../kitchen/surfaces";
import { BOX_SHADOW, UNIT } from "./held-box";

const toScale = ({ canvas, x, y, w, h }: Picture): Picture => ({
  ...{ canvas, x: x * UNIT, y: y * UNIT, w: w * UNIT, h: h * UNIT },
});
export const boxAlone = (box: Box, at: Place): InRoom => ({
  ...{ at, shadow: BOX_SHADOW, lights: [] },
  surfaces: (lens) =>
    [box.body, box.lid].map((it) => standing(lens, toScale(it), at)),
});
