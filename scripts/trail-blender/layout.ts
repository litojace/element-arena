// A chapter's trail as numbers for Blender: its frame, its road and where
// every prop stands, from the very code the game and the tests read
// (story/world/trail/). The models build on this and nothing else, so its
// text is also what tells a test that a layout moved on (inputs.ts).
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import {
  HORIZON_Y,
  depthScale,
  hazeAt,
} from "../../apps/client/src/story/world/trail/paint/trail-camera";
import {
  SHOWN_H,
  toUnits,
  trailFrame,
} from "../../apps/client/src/story/world/trail/paint/trail-frame";
import {
  placeScenes,
  roadHalf,
} from "../../apps/client/src/story/world/trail/paint/trail-placement";
import { PROP_SHAPES } from "../../apps/client/src/story/world/trail/paint/trail-props";
import { FAR_W } from "../../apps/client/src/story/world/trail/paint/land";
import { pointOn } from "../../apps/client/src/story/world/trail/trail-layout";

/** The highest row a land's landmark may reach, flags and all: the star bar
 *  over the trail ends at row 241 on the smallest phone (667x375), which
 *  tests/visual/story-trail.spec.ts measures. */
export const LANDMARK_TOP = 248;

/** What model.py reads as layout.json. */
export function layoutOf(id: string) {
  const chapter = STORY_CHAPTERS.find((c) => c.id === id);
  if (!chapter) throw new Error(`trail-blender: no chapter "${id}"`);
  const frame = trailFrame(chapter);
  const { placements, unplaced } = placeScenes(frame);
  if (unplaced.length)
    throw new Error(
      `trail-blender: ${id} has props without a place: ${unplaced.map((u) => u.item.kind).join(", ")}`,
    );
  /** The road's middle and half-width all the way to the picture's end. */
  const road = frame.layout.bends.flatMap((bend, i, all) =>
    Array.from({ length: i === all.length - 1 ? 33 : 32 }, (_, k) => {
      const [x, y] = toUnits(pointOn(bend, k / 32));
      return [x, y, roadHalf(y)];
    }),
  );
  return {
    chapter: id,
    width: frame.w,
    height: SHOWN_H,
    farWidth: FAR_W,
    horizon: HORIZON_Y,
    landmarkTop: LANDMARK_TOP,
    stops: frame.layout.spots.map(toUnits),
    road,
    /** Depth's scale and haze for each whole row of the picture. */
    rows: Array.from({ length: SHOWN_H + 1 }, (_, y) => [
      depthScale(y),
      hazeAt(y),
    ]),
    placements: placements.map((p) => ({
      kind: p.kind,
      scene: p.scene,
      stop: p.stop,
      x: p.x,
      y: p.y,
      k: p.k,
      flip: p.flip,
      seed: p.seed,
      w: PROP_SHAPES[p.kind].w,
      h: PROP_SHAPES[p.kind].h,
    })),
  };
}
