/** The box where nobody holds it: on the bench, its number to us, or in the
 *  air. */
import type { Marking } from "../../../engine/subjects";
import type { Box } from "../../../props/box";
import { outerSpots } from "../../../props/box-in-view";
import { newCanvas } from "../../../engine/paint";
import {
  MIDDLE,
  seenBox,
  type BoxView,
  type Spot3,
} from "../../../props/box-view";
import { BOX } from "../kitchen-map";
import { boxViewAt, turnedFor } from "../kitchen/box-seen";
import type { Lens, Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import { standing } from "../kitchen/surfaces";
import { drawTheBox } from "./box-drawing";
import { boxReachesDown } from "./box-foot";
import { aloneOntoMarble } from "./box-on-marble";
import { UNIT } from "./box-unit";
import { BOX_SHADOW, boxThrows } from "./box-shadow";

/** Pixels a cm, and as much room as it needs whichever way it is turned. */
const DENSE = 9,
  ROOM = 100;
/** How it is turned, in degrees. */
export interface InTheAir {
  /** In the picture's own plane, clockwise. */
  roll: number;
  /** In the room, about its upright middle (turnedFor). */
  stands: number;
  /** Over 0 its lid comes toward us, below 0 its underside. */
  tilt: number;
}
/** The picture's 0, 0 is the spot of the box that is at `at`. */
function pictured(
  marking: Marking,
  box: Box,
  view: BoxView,
  about: Spot3,
  roll = 0,
) {
  const { canvas, c } = newCanvas(ROOM * DENSE, ROOM * DENSE),
    seen = seenBox(view),
    [middleX, middleY] = seen.at([0, MIDDLE, 0]),
    [x, y] = seen.at(about),
    turn = (roll * Math.PI) / 180;
  c.scale(DENSE, DENSE);
  c.translate(ROOM / 2, ROOM / 2);
  c.rotate(turn);
  c.scale(UNIT, UNIT);
  c.translate(-middleX, -middleY);
  drawTheBox({ ...marking, c }, box, view, { roll: turn });
  return {
    canvas,
    x: -ROOM / 2 - (x - middleX) * UNIT,
    y: -ROOM / 2 - (y - middleY) * UNIT,
    ...{ w: ROOM, h: ROOM },
  };
}
const inRoom = (
  at: Place,
  picture: (lens: Lens) => ReturnType<typeof pictured>,
): InRoom => ({
  ...{ at, shadow: BOX_SHADOW, lights: [] },
  surfaces: (lens) => [standing(lens, picture(lens), at)],
});
/** The middle of its foot is at `at`, and it stands so in the room. */
export const boxAlone = (
  marking: Marking,
  box: Box,
  at: Place,
  stands: number,
): InRoom => ({
  ...{ at, shadow: BOX_SHADOW, lights: [], throws: boxThrows(at) },
  surfaces: (lens) => {
    const view = boxViewAt(
      lens,
      { ...at, up: at.up + BOX.tall / 2 },
      turnedFor(lens, stands),
    );
    return [
      standing(lens, pictured(marking, box, view, [0, 0, 0]), {
        ...at,
        up: at.up + aloneOntoMarble(lens, at, reachesUnder(view)),
      }),
    ];
  },
});
/** How far its lowest corner is seen under the middle of its foot, in cm. */
function reachesUnder(view: BoxView) {
  const { at } = seenBox(view),
    [, foot] = at([0, 0, 0]);
  return (
    (Math.max(...outerSpots({ lid: 0 }).map((it) => at(it)[1])) - foot) * UNIT
  );
}
/** Its middle is at `at`. Its shadow is the one it has when it stands or is
 *  held, so nothing changes when it is let go or caught. */
export const boxInTheAir = (
  marking: Marking,
  box: Box,
  at: Place,
  { roll, stands, tilt }: InTheAir,
): InRoom => {
  const foot = (lens: Lens): Place => ({
    ...at,
    up: at.up - boxReachesDown({ roll, tilt, stands: turnedFor(lens, stands) }),
  });
  return {
    ...inRoom(at, (lens) =>
      pictured(
        ...([marking, box] as const),
        boxViewAt(lens, at, turnedFor(lens, stands), tilt),
        [0, MIDDLE, 0],
        roll,
      ),
    ),
    shadowAt: foot,
    throws: (lens) => boxThrows(foot(lens))?.(lens),
  };
};
