/** The empty roof's pictures: every place and every light of the film. */
import { mix } from "../../../engine/time";
import type { Lens, Place } from "../../ep2/kitchen/lens";
import { ALONG_EYE, FACING_EYE, HOUSE } from "../roof-map";
import { BLACKOUT, BY_THE_FLAME, DAWN, NEON_NIGHT } from "./night";
import type { RoofState } from "./pieces";

const FRAME_WIDE = 1080;
/** From the front: `at` in the middle, `wide` units across at depth `y`. */
export const facing = (
  at: number,
  wide: number,
  { y = 0, horizon = 880, eyeUp = FACING_EYE.up as number } = {},
): Lens => ({
  ...{ eye: { x: at, y: FACING_EYE.y, up: eyeUp }, looks: "wall" },
  focal: (FRAME_WIDE * (FACING_EYE.y - y)) / wide,
  middle: { x: FRAME_WIDE / 2, y: horizon },
});
/** What `facing` is asked for, by name. */
export interface Faced {
  at: number;
  wide: number;
  y: number;
  horizon: number;
}
/** A camera on its way from the one to the other, `k` of it gone. */
export const goesOver = (from: Faced, to: Faced, k: number): Lens =>
  facing(
    mix(from.at, to.at, k),
    // (So much larger each moment, not so many units less.)
    from.wide * (to.wide / from.wide) ** k,
    { y: mix(from.y, to.y, k), horizon: mix(from.horizon, to.horizon, k) },
  );
/** From an eye anywhere on the roof, low and near: what stands closer by is far
 *  larger. `wide` units across at depth `y`. */
export const lowBy = (
  eye: Place,
  wide: number,
  y: number,
  horizon: number,
): Lens => ({
  ...{ eye, looks: "wall", focal: (FRAME_WIDE * (eye.y - y)) / wide },
  middle: { x: FRAME_WIDE / 2, y: horizon },
});
/** Down the roof: `wide` units across at `x`, with depth `y` in the middle. */
export const along = (
  x: number,
  wide: number,
  { y = 0, horizon = 880, eye = ALONG_EYE as Place } = {},
): Lens => {
  const focal = (FRAME_WIDE * (eye.x - x)) / wide;
  return {
    ...{ eye, looks: "oven", focal },
    middle: {
      x: FRAME_WIDE / 2 - (focal * (eye.y - y)) / (eye.x - x),
      y: horizon,
    },
  };
};

/** The wall alone, with the shadows: the bricks' foot low in the picture, and
 *  what the shadows say still above where captions lie. */
export const THE_WALL = facing(5.75, 4.9, { y: HOUSE.front, horizon: 920 });

/** On our side of the tank, for the elevator from near. */
export const BEFORE_THE_ELEVATOR: Place = { x: 0.2, y: 0.9, up: 1.5 };
const RESTING: RoofState = {
  night: NEON_NIGHT,
  ...{ stairsDoor: 0, houseDoor: 0, cabDoors: 0, sunk: 0 },
};
export interface View {
  name: string;
  lens: Lens;
  state: RoofState;
  /** This many frames side by side make one wide picture. */
  frames?: number;
  /** Draw over it where one can stand, and what stands there already. */
  marked?: boolean;
}
const WHOLE: Omit<View, "name"> = {
  frames: 5,
  lens: { ...facing(0.55, 4.25), middle: { x: 2700, y: 960 } },
  state: { ...RESTING, stairsDoor: 1, houseDoor: 1, cabDoors: 1 },
};
/** Both iron doors, from ajar to wide open: is each as thick as it is? */
const DOORS: readonly View[] = [0.2, 0.45, 0.75, 1].flatMap((open) => {
  const name = (door: string) => `${door}-door-${Math.round(open * 100)}`;
  return [
    {
      name: name("stairs"),
      lens: facing(-4.75, 2, { y: -2.3, horizon: 700 }),
      state: { ...RESTING, stairsDoor: open },
    },
    {
      name: name("house"),
      lens: facing(8.6, 2.2, { y: -1.7, horizon: 700 }),
      state: { ...RESTING, houseDoor: open },
    },
  ];
});
export const VIEWS: readonly View[] = [
  ...DOORS,
  { name: "whole", ...WHOLE },
  { name: "open-floor", ...WHOLE, marked: true },
  {
    name: "stairs-and-cat",
    lens: facing(-2.9, 5.6),
    state: { ...RESTING, stairsDoor: 1 },
  },
  {
    name: "stairs-down",
    lens: {
      ...{ eye: { x: -4.75, y: -0.5, up: 1.95 }, looks: "wall", focal: 1500 },
      middle: { x: 620, y: -170 },
    },
    state: { ...RESTING, stairsDoor: 1 },
  },
  { name: "iron-door", lens: facing(8.1, 2.6), state: RESTING },
  {
    name: "elevator",
    lens: along(-8, 3, { y: -0.5, eye: BEFORE_THE_ELEVATOR }),
    state: { ...RESTING, cabDoors: 1 },
  },
  {
    name: "tank-and-washing",
    lens: facing(1.7, 3.8, { y: -1 }),
    state: RESTING,
  },
  {
    name: "rail-live",
    lens: facing(-0.8, 3.4, { y: -3.1, horizon: 960 }),
    state: { ...RESTING, night: { ...NEON_NIGHT, rail: 1 } },
  },
  {
    name: "blackout",
    lens: facing(-0.9, 6.6, { horizon: 980 }),
    state: { ...RESTING, night: BLACKOUT },
  },
  {
    name: "half-dark",
    lens: facing(-0.9, 6.6, { horizon: 980 }),
    state: { ...RESTING, night: { ...BLACKOUT, rows: [0, 0, 0.4, 1, 1] } },
  },
  {
    name: "bricks-by-the-flame",
    lens: facing(5.75, 5),
    state: { ...RESTING, night: BY_THE_FLAME },
  },
  {
    name: "dawn",
    lens: facing(2.2, 6.6, { horizon: 980 }),
    state: { ...RESTING, night: DAWN, houseDoor: 1 },
  },
  {
    name: "the-end",
    lens: along(1.6, 4.2, { y: -0.75, horizon: 700 }),
    state: { ...RESTING, night: DAWN, sunk: 0.75 },
  },
];
