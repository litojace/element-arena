/** The box where nobody holds it: on the bench, its number to us, or in the
 *  air. */
import type { Box } from "../../../props/box";
import { newCanvas, put, type Picture } from "../../../engine/paint";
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

/** Pixels a cm, and as much room as it needs whichever way it is turned. */
const DENSE = 9,
  ROOM = 100;
/** Turned `turn` degrees about its middle, which is at `at`. */
export const boxInTheAir = (box: Box, at: Place, turn: number): InRoom => {
  const { canvas, c } = newCanvas(ROOM * DENSE, ROOM * DENSE),
    { y, h } = box.body;
  c.scale(DENSE, DENSE);
  c.translate(ROOM / 2, ROOM / 2);
  c.rotate((turn * Math.PI) / 180);
  c.scale(UNIT, UNIT);
  c.translate(0, -(y + h / 2));
  put(c, box.body);
  put(c, box.lid);
  const art = { canvas, x: -ROOM / 2, y: -ROOM / 2, w: ROOM, h: ROOM };
  return {
    ...{ at, shadow: BOX_SHADOW, lights: [] },
    surfaces: (lens) => [standing(lens, art, at)],
  };
};
