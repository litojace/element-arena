// What the story trails' painted pictures are made from (docs/story-trail.md,
// "Painted when the game is built"): their painters, the layout and scene
// data they paint from, the chapters' stage lists, and the comic painters and
// den brushes they borrow. `paint.spec.ts` writes their hash beside the
// pictures, with each trail's stops as painted (they come from the chapters'
// comics too, whose words don't change a trail);
// tests/unit/story-trail-paint.test.ts fails when either has changed since,
// so the trail never ships pictures of an older painting.
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { hashOf, paintedFrom } from "../paint-inputs.mjs";
import { DEN_BRUSHES } from "../story-paint/inputs.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const TRAIL = "apps/client/src/story/world/trail/";
const CHAPTERS = "packages/shared/src/story/chapters/";
export const TRAIL_DIR = ROOT + TRAIL;
export const PAINTED_DIR = TRAIL_DIR + "painted/";

/** The files, relative to the repository, in a fixed order. */
export const inputFiles = () =>
  paintedFrom(
    [
      TRAIL + "paint/build.ts",
      "packages/shared/src/story/catalog.ts",
      ...readdirSync(ROOT + CHAPTERS)
        .filter((f) => f.endsWith(".ts"))
        .map((f) => CHAPTERS + f),
    ],
    {
      follow: [TRAIL, "apps/client/src/story/comic/scenery/"],
      leaves: DEN_BRUSHES,
    },
  );

/** One hash over every input's name and text. */
export const inputsHash = () => hashOf(inputFiles());
