// What a Keeper's shipped art is made from (story/keeper-art/): its rig and
// the files that one paints with. `paint.spec.ts` writes the hash beside the
// pictures; tests/unit/keeper-art.test.ts fails when a drawing has changed
// since, so a comic never shows an older Keeper than its raid.
import { fileURLToPath } from "node:url";
import { hashOf, paintedFrom } from "../paint-inputs.mjs";

const SRC = "apps/client/src/";
export const CLIENT_DIR = fileURLToPath(
  new URL(`../../${SRC}`, import.meta.url),
);
export const PAINTED_DIR = `${CLIENT_DIR}story/keeper-art/painted/`;

/** The files a Keeper's `rig` paints with: itself and the Keeper's drawings. */
export const inputFiles = (rig) =>
  paintedFrom([`${SRC}${rig}.ts`], {
    follow: [`${SRC}${rig.replace(/-rig$/, "")}`],
  });
export const inputsHash = (rig) => hashOf(inputFiles(rig));
export const inputsNote = (id) => `${PAINTED_DIR}${id}.inputs.json`;
/** Packs the painted files smaller, every pixel kept, and notes their sizes. */
export const PACK = fileURLToPath(new URL("./pack.py", import.meta.url));
