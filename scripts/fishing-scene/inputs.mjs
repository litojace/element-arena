// What the fishing close-up's pictures are made from (docs/fishing-scene.md):
// its painters, the Plaza's greenery and the den brushes they borrow.
// paint.spec.ts writes their hash beside the pictures;
// tests/unit/fishing-scene.test.ts fails when they have changed since.
import { fileURLToPath } from "node:url";
import { hashOf, paintedFrom } from "../paint-inputs.mjs";

const FIGHT = "apps/client/src/plaza/fight/";
const PLAZA_PAINT = "apps/client/src/plaza/paint/";
export const FIGHT_DIR = fileURLToPath(
  new URL(`../../${FIGHT}`, import.meta.url),
);
export const PAINTED_DIR = FIGHT_DIR + "painted/";

export const inputFiles = () =>
  paintedFrom([`${FIGHT}paint/build.ts`], {
    follow: [FIGHT, PLAZA_PAINT],
    leaves: [
      "apps/client/src/hub-art/tree-line.ts",
      "apps/client/src/lobby-dens/kit.ts",
      "apps/client/src/lobby-dens/paint-kit.ts",
      "apps/client/src/lobby-dens/scenery.ts",
    ],
  });
export const inputsHash = () => hashOf(inputFiles());
