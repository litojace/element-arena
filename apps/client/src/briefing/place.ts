/**
 * Where a briefing stands: the story's own painted place of a stage, or the
 * court the room is fought on (results/stage/ground.ts), seen from its front.
 */
import type { Snapshot } from "@arena/shared";
import { BACKDROPS, type ComicBackdrop } from "../story/comic/backdrops";
import type { Backdrop } from "../story/comic/backdrops/backdrop";
import { picturesFor } from "../story/comic/comic-backdrops";
import { STAGE_PLACES, STANDS_FROM } from "./stage-places";
import { FRAME } from "../story/comic/scenery/vale-frame";
import { loadPictures } from "../story/comic/scenery/pictures";

/** The plain backdrop the court's own picture is laid in. */
export const COURT = "court" satisfies ComicBackdrop;

/** Downloads a stage's place while its room is asked for. */
export function downloadPlace(stageId: string) {
  const place = STAGE_PLACES[stageId];
  if (place) void loadPictures(picturesFor([place]));
}

export const placeOf = (s: Snapshot): ComicBackdrop =>
  (s.story && STAGE_PLACES[s.story.stageId]) || COURT;

/** The open floor a side stands on, in percent of the picture's height. */
export interface Ground {
  eye: number;
  /** The furthest feet stand: before the wall and every thing in the picture. */
  back: number;
  /** The nearest: past what lies before the part to stand on (grass,
   *  the steps up to a deck). */
  near: number;
}
/** Feet stay this far before what stands behind them. */
const BEFORE = 1;
/** `place`'s, in a picture `shape` wide over high. */
export function groundOf(place: ComicBackdrop, shape: number): Ground {
  const { floor } = BACKDROPS[place] as Backdrop;
  if (!floor) throw new Error(`briefing: ${place} has no floor to stand on`);
  const half = (shape * FRAME.h) / 2;
  const feet = (floor.things ?? [])
    .filter(
      ({ from, to }) => from < FRAME.w / 2 + half && to > FRAME.w / 2 - half,
    )
    .map((thing) => thing.foot);
  return {
    eye: floor.eye,
    back: Math.min(floor.wall, ...feet) - BEFORE,
    near: STANDS_FROM[place] ?? floor.near ?? 0,
  };
}
