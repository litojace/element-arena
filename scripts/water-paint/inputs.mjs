// What the water's pictures are made from (docs/water.md): its painter and
// the sizes it fills. paint.spec.ts writes their hash beside the pictures;
// tests/unit/water.test.ts fails when they have changed since.
import { fileURLToPath } from "node:url";
import { hashOf, paintedFrom } from "../paint-inputs.mjs";

const WATER = "apps/client/src/water/";
export const WATER_DIR = fileURLToPath(
  new URL(`../../${WATER}`, import.meta.url),
);
export const PAINTED_DIR = WATER_DIR + "painted/";

export const inputFiles = () =>
  paintedFrom([`${WATER}paint/build.ts`], {
    follow: [WATER],
    leaves: ["apps/client/src/animation/fade-curves.ts"],
  });
export const inputsHash = () => hashOf(inputFiles());
