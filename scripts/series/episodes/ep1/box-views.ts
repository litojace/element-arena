/**
 * From where the box is seen in each part of the film: its place's own eye, and
 * how it is turned there (props/box-view.ts). It is turned one way as long as
 * nobody moves it, whatever the camera does. In degrees.
 */
import { CAMP } from "./the-road";
import { mix } from "../../engine/time";
import { viewIn, type BoxView } from "../../props/box-view";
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

/** On a head from the side its front looks half to us, half ahead: `ahead` is 1
 *  for one that goes to the right, -1 to the left. */
const ON_HEAD = -30;
export const onHead = (box: At, ahead = 1) => inWoods(box, ON_HEAD * ahead);
/** Thrown off that head: its lid goes on over, so many degrees a second. */
const GOES_OVER = 95;
export const thrown = (box: At, since: number): BoxView => ({
  ...onHead(box),
  tilt: GOES_OVER * Math.max(0, since),
});
/** The camera is well over the long road, but whoever carries it there is drawn
 *  level: a box on a head is seen from no higher than this. */
const HEADS_HIGHEST = 14;
export const onHeadFarOff = (box: At): BoxView => {
  const view = viewIn(
    { eye: { ...LONG_ROADS_EYE, far: ROAD_FAR }, box },
    ON_HEAD,
  );
  return { ...view, above: Math.min(HEADS_HIGHEST, view.above) };
};
/** Down out of the air, still turning; from the catch on it comes level, and is
 *  put down turned to Pyranda. `falls` and `settles`: 0 to 1. */
const FALLS = { turn: 32, tilt: [-95, -18] } as const,
  PUT_DOWN = 14;
export const falling = (box: At, falls: number, settles: number): BoxView => ({
  ...inWoods(box, mix(FALLS.turn, PUT_DOWN, settles)),
  tilt: mix(FALLS.tilt[0], FALLS.tilt[1], falls) * (1 - settles),
});
/** By the camp, and still there in the morning. */
export const CAMPS_VIEW = inWoods(CAMP.box, -14);
