/** The box where nobody holds it: on the bench, its number to us, or in the
 *  air. */
import type { Marking } from "../../../engine/subjects";
import type { Box } from "../../../props/box";
import { newCanvas } from "../../../engine/paint";
import type { Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import { standing } from "../kitchen/surfaces";
import { drawTheBox } from "./box-drawing";
import { BOX_SHADOW, UNIT } from "./held-box";

/** Pixels a cm, and as much room as it needs whichever way it is turned. */
const DENSE = 9,
  ROOM = 100;
/** Turned `turn` degrees about its middle; the picture's 0, 0 is that middle,
 *  or its foot's. */
function pictured(
  marking: Marking,
  box: Box,
  turn: number,
  about: "middle" | "foot",
) {
  const { canvas, c } = newCanvas(ROOM * DENSE, ROOM * DENSE),
    { y, h } = box.body,
    middle = y + h / 2;
  c.scale(DENSE, DENSE);
  c.translate(ROOM / 2, ROOM / 2);
  c.rotate((turn * Math.PI) / 180);
  c.scale(UNIT, UNIT);
  c.translate(0, -middle);
  drawTheBox({ ...marking, c }, box);
  const foot = about === "foot" ? middle * UNIT : 0;
  return { canvas, x: -ROOM / 2, y: -ROOM / 2 + foot, w: ROOM, h: ROOM };
}
const inRoom = (at: Place, art: ReturnType<typeof pictured>): InRoom => ({
  ...{ at, shadow: BOX_SHADOW, lights: [] },
  surfaces: (lens) => [standing(lens, art, at)],
});
export const boxAlone = (marking: Marking, box: Box, at: Place) =>
  inRoom(at, pictured(marking, box, 0, "foot"));
/** Its middle is at `at`. */
export const boxInTheAir = (
  marking: Marking,
  box: Box,
  at: Place,
  turn: number,
) => inRoom(at, pictured(marking, box, turn, "middle"));
