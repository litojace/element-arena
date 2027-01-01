/** From the burst sack on, flour lies on the floor, the bench and everybody. */
import type { Ready } from "../clips/clip";
import { heelOf } from "../cast/push-places";
import type { FallenFlour } from "../kitchen/fallen-flour";
import type { PushTrack } from "../kitchen/push-track";
import { mix } from "../../../engine/time";
import {
  DRIFT,
  LONE_NUT,
  MOSSLOTH,
  VOLTKIT_FLOURED,
  VOLTKIT_RECOILS,
  VOLTKIT_SHOOTS,
} from "../kitchen-map";
import type { Covers } from "../kitchen/room";
import { pushMarks } from "./push-marks";
import { PUSHED } from "./pushed";

interface Pressed {
  /** The box has been pushed this far: its track lies on the bench. */
  box?: number;
}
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
  flour.tracks(
    [VOLTKIT_SHOOTS.x + VOLTKIT_RECOILS, VOLTKIT_FLOURED.x],
    VOLTKIT_FLOURED.y,
    0,
  ),
];

/** The one track of the box, pushed to `box`; `gone`: its own place shows;
 *  `dusted`: the blast's flour has come down on it, 0 to 1. */
export const pushedOver = (
  track: PushTrack,
  box: number,
  { gone = false, dusted = 0 } = {},
) => {
  const marks = pushMarks(box),
    { bench, benchEdge } = track(
      gone ? { ...marks, to: marks.front } : marks,
      dusted,
    );
  return { bench: [bench], benchEdge: [benchEdge] };
};
/** What of it stands up: the heap before the box, the ridge at Voltkit's heels,
 *  and the drift Cindrake leapt out of. */
export function pushedThings(
  { pushTrack, ridge, drift }: Ready,
  box: number,
  left: "whole" | "torn" = "torn",
) {
  const marks = pushMarks(box);
  return [
    drift({ ...DRIFT, up: 0 }, left),
    ...(marks.heap ? [pushTrack(marks).heap] : []),
    ...(marks.heels?.big ? [ridge(heelOf(box), marks.heels.big)] : []),
  ];
}
/** All that lies about, with what else covers those places over it. */
export const flourLies = (flour: FallenFlour, over: Covers = {}): Covers => ({
  ...{ wall: over.wall, ceiling: over.ceiling },
  cupboards: [flour.atTheWall, ...(over.cupboards ?? [])],
  floor: [flour.floor, ...(over.floor ?? [])],
  bench: [flour.bench, ...(over.bench ?? [])],
  benchEdge: over.benchEdge,
  beforeBench: [flour.atTheBench, ...(over.beforeBench ?? [])],
});
/** From the blast to the film's end: the whole track lies on the bench, the
 *  bare place where the box stood with it, a little of the flour thrown up
 *  come down on it (`dusted`), and under all that comes over it later; what was pressed into the floor is gone, blown over in 39. */
export const afterTheBlast = (
  { flour, pushTrack }: Ready,
  over: Covers = {},
  dusted = 1,
): Covers => {
  const { bench, benchEdge } = pushedOver(pushTrack, PUSHED[33], {
    ...{ gone: true, dusted },
  });
  return flourLies(flour, {
    ...over,
    bench: [...bench, ...(over.bench ?? [])],
    benchEdge: [...benchEdge, ...(over.benchEdge ?? [])],
  });
};
export const overFlour = ({ box }: Pressed = {}, dusted = FRESH) => ({
  dusted,
  sack: "burst" as const,
  covers: ({ flour, pushTrack }: Ready): Covers =>
    flourLies(flour, {
      floor: floorMarks(flour),
      ...(box === undefined ? {} : pushedOver(pushTrack, box)),
    }),
});
