// What the far towers behind a climb's end are painted from: the painter, its
// plan, and the brushes it borrows. paint.spec.ts writes the hash beside the
// picture; tests/unit/far-towers.test.ts fails when they have changed since.
import { fileURLToPath } from "node:url";
import { hashOf, paintedFrom } from "../paint-inputs.mjs";
import { DEN_BRUSHES } from "../story-paint/inputs.mjs";

const TOWERS = "apps/client/src/results/stage/towers/",
  BRUSHES = "apps/client/src/story/comic/scenery/paint/";
export const TOWERS_DIR = fileURLToPath(
  new URL(`../../${TOWERS}`, import.meta.url),
);
export const PICTURE = `${TOWERS_DIR}far-towers.webp`;
export const NOTE = `${TOWERS_DIR}far-towers.inputs.json`;
export const inputsHash = () =>
  hashOf(
    paintedFrom([`${TOWERS}paint/build-towers.ts`, `${BRUSHES}build.ts`], {
      follow: [TOWERS, BRUSHES],
      leaves: DEN_BRUSHES,
    }),
  );
