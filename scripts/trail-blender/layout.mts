// A chapter's trail as numbers for Blender: its frame, its road and where
// every prop stands, from the very code the game and the tests read
// (story/world/trail/). model.py builds on this and nothing else.
//
//   npx tsx scripts/trail-blender/layout.mts c1 <work folder>/layout.json
import { writeFileSync } from "node:fs";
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

const [id, out] = process.argv.slice(2);
const chapter = STORY_CHAPTERS.find((c) => c.id === id);
if (!chapter || !out)
  throw new Error(`layout.mts <chapter> <file>: no chapter "${id}"`);

const frame = trailFrame(chapter);
const { placements, unplaced } = placeScenes(frame);
if (unplaced.length)
  throw new Error(
    `layout.mts: ${id} has props without a place: ${unplaced.map((u) => u.item.kind).join(", ")}`,
  );

/** The road's middle and half-width all the way to the picture's end. */
const road = frame.layout.bends.flatMap((bend, i, all) =>
  Array.from({ length: i === all.length - 1 ? 33 : 32 }, (_, k) => {
    const [x, y] = toUnits(pointOn(bend, k / 32));
    return [x, y, roadHalf(y)];
  }),
);

writeFileSync(
  out,
  JSON.stringify(
    {
      chapter: id,
      width: frame.w,
      height: SHOWN_H,
      farWidth: FAR_W,
      horizon: HORIZON_Y,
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
    },
    null,
    1,
  ) + "\n",
);
