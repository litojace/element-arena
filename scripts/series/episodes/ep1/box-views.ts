/**
 * From where the box is seen in each part of the film: its place's own eye, and
 * how it is turned there (props/box-view.ts). It is turned one way as long as
 * nobody moves it, whatever the camera does. In degrees.
 */
import { FLIES_S, overAt } from "./the-flight";
import { CAMP } from "./the-road";
import { mix } from "../../engine/time";
import { heldView, viewIn, type BoxView } from "../../props/box-view";
import { HEAD_TURNS } from "../../props/on-crown";
import { EYE as DOORS_EYE } from "../../places/doorway-art";
import { EYE as LONG_ROADS_EYE } from "../../places/long-road-ground";
import { EYE_LINE } from "../../places/woods-ground";

/** The middle of its foot, and how large it is drawn. */
interface At {
  x: number;
  y: number;
  size?: number;
}
/** The room's: as high as its round table's top is seen to be. */
const ROOMS_EYE = { x: 800, y: 369, far: 1200 } as const;
/** How far the camera is out of doors. */
const WOODS_FAR = 900,
  ROAD_FAR = 1300;

/** On the room's table, turned by so much. */
export const onTable = (box: At, turned: number) =>
  viewIn({ eye: ROOMS_EYE, box }, turned);
/** On the doorstep, set down a little askew. */
export const onStep = (box: At) => viewIn({ eye: DOORS_EYE, box }, -16);
/** Out of doors the camera goes along with what it looks at. */
export const inWoods = ({ x, y }: At, turned: number) =>
  viewIn({ eye: { x, y: EYE_LINE, far: WOODS_FAR }, box: { x, y } }, turned);

/** On a head from the side it is turned as that is: `ahead` is 1 for one that
 *  goes to the right, -1 to the left, and between them it goes round by way of
 *  us. */
export const turnOnHead = (ahead = 1) => HEAD_TURNS.right * ahead;
export const onHead = (box: At, ahead = 1) => inWoods(box, turnOnHead(ahead));
/** Thrown off that head so long ago: its lid goes on over (the-flight.ts). */
export const thrown = (box: At, since: number): BoxView => ({
  ...onHead(box),
  tilt: overAt(Math.max(0, since)),
});
/** The camera is well over the long road. */
export const onHeadFarOff = (box: At): BoxView =>
  heldView(
    viewIn({ eye: { ...LONG_ROADS_EYE, far: ROAD_FAR }, box }, turnOnHead()),
  );
/** Down out of the air, its lid still going over until it is caught, so many
 *  seconds from now; then it comes level, and is put down turned to Pyranda.
 *  `settles`: 0 to 1. */
const FALLS_TURNED = 32,
  PUT_DOWN = 14;
export const falling = (
  box: At,
  untilCaught: number,
  settles: number,
): BoxView => ({
  ...inWoods(box, mix(FALLS_TURNED, PUT_DOWN, settles)),
  tilt: overAt(FLIES_S - untilCaught) * (1 - settles),
});
/** By the camp, and still there in the morning. */
export const CAMPS_VIEW = inWoods(CAMP.box, -14);
