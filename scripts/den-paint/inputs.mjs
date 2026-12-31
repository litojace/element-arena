// What the dens' painted pictures are made from (docs/lobby-dens.md,
// "Painted when the game is built"): every file that draws or paints a den.
// `paint.spec.ts` writes their hash beside the pictures;
// tests/unit/den-painted.test.ts fails when they have changed since, so a
// den is never shipped with pictures of an older drawing.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const DENS_DIR = fileURLToPath(
  new URL("../../apps/client/src/lobby-dens/", import.meta.url),
);
export const PAINTED_DIR = DENS_DIR + "painted/";

/** The files, relative to lobby-dens/, in a fixed order. */
export function inputFiles() {
  const inDir = (dir, kind = ".ts") =>
    readdirSync(DENS_DIR + dir)
      .filter((f) => f.endsWith(kind))
      .map((f) => `${dir}/${f}`);
  return [
    "kit.ts",
    "motion-layers.ts",
    "paint-kit.ts",
    "paint-build.ts",
    "scenery.ts",
    // The game's swell, which the Beach Hut's sea wears.
    "../water/waves.ts",
    ...inDir("dens"),
    ...inDir("paint"),
    ...inDir("tree-roof"),
    ...inDir("ceilings"),
    // Where the modeled dens' pictures lie (scripts/den-blender), and their
    // own pieces.
    ...inDir("modeled", ".json"),
    ...inDir("modeled"),
  ].sort();
}

/** One hash over every input's name and text. */
export function inputsHash() {
  const hash = createHash("sha256");
  for (const file of inputFiles()) {
    hash.update(file + "\0");
    hash.update(readFileSync(DENS_DIR + file, "utf8").replace(/\r\n/g, "\n"));
    hash.update("\0");
  }
  return hash.digest("hex");
}
