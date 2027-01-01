// What the story trails' painted pictures are made from (docs/story-trail.md,
// "Painted when the game is built"): their painters, the layout and scene
// data they paint from, and the comic painters and den brushes they borrow.
// `paint.spec.ts` writes their hash beside the pictures. All a picture takes
// from its chapter is the stops it has, noted there by name: a stage's foes,
// rules and words don't change a trail. A trail modeled in Blender has notes
// of its own (scripts/trail-blender/made_from.py), so the painters count only
// while they still paint one;
// tests/unit/story-trail-paint.test.ts fails when either has changed since,
// so the trail never ships pictures of an older painting.
import { fileURLToPath } from "node:url";
import { hashOf, paintedFrom } from "../paint-inputs.mjs";
import { DEN_BRUSHES } from "../story-paint/inputs.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const TRAIL = "apps/client/src/story/world/trail/";
export const TRAIL_DIR = ROOT + TRAIL;
export const PAINTED_DIR = TRAIL_DIR + "painted/";

/** The painters' files, relative to the repository, in a fixed order. */
export const inputFiles = () =>
  paintedFrom([TRAIL + "paint/build.ts"], {
    follow: [TRAIL, "apps/client/src/story/comic/scenery/"],
    leaves: DEN_BRUSHES,
  });

/** One hash over the painters' names and text; null when `pictures`, the
 *  names of those they paint (build.ts, `trailPictures`), is empty. */
export const inputsHash = (pictures) =>
  pictures.length ? hashOf(inputFiles()) : null;
