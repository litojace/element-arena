/** From the burst sack on, flour lies on the floor, the bench and everybody. */
import type { Ready } from "../clips/clip";
import type { FallenFlour } from "../kitchen/fallen-flour";
import { mix } from "../../../engine/time";
import {
  BENCH,
  LONE_NUT,
  MOSSLOTH,
  VOLTKIT_FLOURED,
  VOLTKIT_SHOOTS,
} from "../kitchen-map";
import type { Covers } from "../kitchen/room";

interface Pressed {
  /** Two heel tracks along the bench, from one x to the other. */
  tracks?: readonly [number, number];
  /** What was pressed into the floor is gone: the blast blew flour over it. */
  blownOver?: boolean;
}
/** Where the heels went, across the bench: the way the box is pushed. */
const HEELS_Y = BENCH.lane + 0.03;
/** How much of it lies on whoever was near, before the blast shook it. */
const FRESH = 0.9;

/** The last of the little prints: right at Mossloth's heel, as it stood. */
const CLEAR = 0.03,
  HEEL = {
    x: mix(MOSSLOTH[0].x - 0.14, LONE_NUT.x, CLEAR),
    y: mix(MOSSLOTH[0].y + 0.05, LONE_NUT.y, CLEAR),
  };
/** In the floor's flour, in every picture of it from 29 to the blast of 37:
 *  where the nut lay and what led away from there, and the way the wave took
 *  Voltkit. */
export const floorMarks = (flour: FallenFlour) => [
  flour.prints(LONE_NUT, HEEL),
  flour.tracks([VOLTKIT_SHOOTS.x, VOLTKIT_FLOURED.x], VOLTKIT_FLOURED.y, 0),
];

/** All that lies about, with what else covers those places over it. */
export const flourLies = (
  flour: FallenFlour,
  over: Omit<Covers, "beforeBench"> = {},
): Covers => ({
  ...{ wall: over.wall, ceiling: over.ceiling },
  cupboards: [flour.atTheWall, ...(over.cupboards ?? [])],
  floor: [flour.floor, ...(over.floor ?? [])],
  bench: [flour.bench, ...(over.bench ?? [])],
  beforeBench: [flour.atTheBench],
});
export const overFlour = (
  { tracks, blownOver }: Pressed = {},
  dusted = FRESH,
) => ({
  dusted,
  // (Torn to bits: its rags behind two heads looked like somebody's ears.)
  sack: "unseen" as const,
  covers: ({ flour }: Ready): Covers =>
    flourLies(flour, {
      floor: blownOver ? [] : floorMarks(flour),
      bench: tracks && [flour.tracks(tracks, HEELS_Y)],
    }),
});
