/**
 * Where a briefing stands: the story's own painted place of a stage, or the
 * court the room is fought on (results/stage/ground.ts), seen from its front.
 */
import type { Snapshot } from "@arena/shared";
import type { ComicBackdrop } from "../story/comic/backdrops";
import { picturesFor } from "../story/comic/comic-backdrops";
import { loadPictures } from "../story/comic/scenery/pictures";

export interface Place {
  backdrop: ComicBackdrop;
  /** The furthest feet stand, percent of the picture: before every column,
   *  drum and wall on it. */
  back: number;
}
/** The place of each stage, as its comics show it. */
const STAGE_PLACES: Readonly<Record<string, Place>> = {
  "c1-t3": { backdrop: "columns", back: 17 },
  "c1-t8": { backdrop: "arena-day", back: 18 },
};
/** The plain backdrop the court's own picture is laid in. */
export const COURT: Place = { backdrop: "court", back: 28 };

/** Downloads a stage's place while its room is asked for. */
export function downloadPlace(stageId: string) {
  const place = STAGE_PLACES[stageId];
  if (place) void loadPictures(picturesFor([place.backdrop]));
}

export const placeOf = (s: Snapshot): Place =>
  (s.story && STAGE_PLACES[s.story.stageId]) || COURT;
