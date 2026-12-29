/**
 * Fizz or Crackle drawn in a comic: the raid's rig (boss-vector-twins-rig.ts)
 * in its first phase's look, its face and its lights given by the comic's
 * data instead of a fight.
 */
import {
  TWINS_SCALE,
  type TwinIndex,
  type TwinPose,
} from "../../../boss-vector-twins";
import { paintVectorTwin, readyAtlas } from "../../../boss-vector-twins-rig";
import { ANGLE } from "../comic-actors";
import { everydayMood, type EverydayMood } from "./everyday-mood";
import { tiltOf, type ComicRig, type RigMaker } from "./guest";
import { fromItsPage } from "./page-art";
import { AT_EASE, FLOOR } from "./storm-twins-pose";

type Face = Pick<TwinPose, "look" | "mouth" | "droop">;
/** Each twin's faces: Fizz is quick to shout, Crackle to sulk. */
export const TWIN_MOODS: Record<TwinIndex, Record<EverydayMood, Face>> = {
  0: {
    normal: { look: "idle", mouth: "smile", droop: 0 },
    happy: { look: "idle", mouth: "open", droop: -0.2 },
    // Shouting at its twin.
    hurt: { look: "glare", mouth: "open", droop: -0.3 },
    dizzy: { look: "dizzy", mouth: "flat", droop: 0.6 },
    // For once, no shouting.
    focus: { look: "wide", mouth: "flat", droop: 0 },
  },
  1: {
    normal: { look: "idle", mouth: "flat", droop: 0.4 },
    happy: { look: "idle", mouth: "smile", droop: 0 },
    hurt: { look: "glare", mouth: "grit", droop: 0.3 },
    dizzy: { look: "dizzy", mouth: "flat", droop: 0.8 },
    // Its eyes open properly.
    focus: { look: "wide", mouth: "o", droop: 0 },
  },
};

/** A maker of one twin (its atlas is painted in the scene, once for both). */
export const prepareTwin = async (twin: TwinIndex): Promise<RigMaker> => {
  const placeAtlas = await readyAtlas();
  return (scene, depth): ComicRig => {
    const page = placeAtlas(scene);
    const layer = scene.add.graphics().setDepth(depth);
    const rig: ComicRig = {
      // It has no moves of its own here: its face and its bob say it.
      trigger: () => {},
      render({ order, mood }, x, y, now, scale, alpha) {
        layer
          .setPosition(x, y)
          .setRotation(tiltOf(order))
          .setScale(scale)
          .setAlpha(alpha);
        paintVectorTwin(layer, {
          twin,
          x: 0,
          y: FLOOR,
          angle: ANGLE[order.facing],
          clock: now / 1000,
          gilded: false,
          ...AT_EASE,
          pose: {
            ...TWIN_MOODS[twin][everydayMood(mood)],
            glow: order.light ?? 0,
            // In the air it has no puddle under it, and doesn't hop.
            aloft: !order.onFloor,
          },
        });
      },
      destroy: () => layer.destroy(),
    };
    return fromItsPage(rig, scene, page, TWINS_SCALE);
  };
};
