/**
 * A chapter's trail as its painters see it (docs/story-trail.md): every
 * stop the chapter has, in trail order, and the layout the game uses
 * (trail-layout.ts), in painting units: 900 to the trail's height, as the
 * comic's frame (story/comic/scenery/vale-frame.ts), saved at 0.8 (720 px
 * tall, a den's own scale).
 */
import type { StoryChapterState } from "../../../../../../../packages/shared/src/story/progress";
import type { StoryChapter } from "../../../../../../../packages/shared/src/story/types";
import { stopId, trailStops } from "../../world-model";
import { TRAIL_SHOWN, trailLayout, type TrailLayout } from "../trail-layout";

/** Painting units to the trail's height. */
export const TRAIL_H = 900;
/**
 * How far down the pictures are painted: the share of the height the view
 * shows (trail-layout.ts), the land in front cut below the stops' stars.
 */
export const SHOWN_H = Math.round(TRAIL_H * TRAIL_SHOWN);
/** Where the far land meets the sky, as a share of the height. */
export const TRAIL_HORIZON = 0.34;

export interface TrailFrame {
  chapter: string;
  /** Every stop's id, in trail order. */
  ids: readonly string[];
  layout: TrailLayout;
  /** The ground picture's width in painting units. */
  w: number;
}

/**
 * The trail of `chapter` with every stage in it: the pictures are painted
 * for the whole chapter, whatever a player has been sent.
 */
export function trailFrame(chapter: StoryChapter): TrailFrame {
  const every = {
    stages: chapter.stages.map((s) => ({ id: s.id })),
  } as unknown as StoryChapterState;
  const ids = trailStops(chapter, every, new Set()).map(stopId);
  const layout = trailLayout(ids.length);
  return {
    chapter: chapter.id,
    ids,
    layout,
    w: Math.round(layout.width * TRAIL_H),
  };
}

/** A point of the layout (heights, shares) in painting units. */
export const toUnits = ([x, y]: readonly [number, number]) =>
  [x * TRAIL_H, y * TRAIL_H] as const;
