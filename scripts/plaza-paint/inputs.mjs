// What the Plaza's painted pictures are made from (docs/plaza-paint.md,
// "Painted when the game is built"): its painters, the drawings they
// repaint and the brushes they borrow. `paint.spec.ts` writes their hash
// beside the pictures; tests/unit/plaza-painted.test.ts fails when they
// have changed since, so the Plaza never ships pictures of an older
// drawing.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SRC = fileURLToPath(new URL("../../apps/client/src/", import.meta.url));
export const PLAZA_DIR = SRC + "plaza/";
export const PAINTED_DIR = PLAZA_DIR + "painted/";

/** The files, relative to apps/client/src/, in a fixed order. */
export function inputFiles() {
  const painters = readdirSync(PLAZA_DIR + "paint")
    .filter((f) => f.endsWith(".ts"))
    .map((f) => `plaza/paint/${f}`);
  return [
    // The shared layout the ground bakes in (paths, trees, the shadows).
    "../../../packages/shared/src/plaza.ts",
    // The ground and everything painted into it.
    "plaza/plaza-ground-paint.ts",
    "plaza/plaza-ground-art.ts",
    "plaza/plaza-pitch-art.ts",
    "plaza/plaza-surround-art.ts",
    "plaza/plaza-surround.ts",
    "plaza/plaza-scene-layout.ts",
    "plaza/plaza-still-shadows.ts",
    "plaza/plaza-map.ts",
    // A shadow's darkness and flatness (shared with the champions').
    "hub-art/ground-shadow.ts",
    // The sprites it repaints.
    "hub-art/gfx.ts",
    "hub-art/gfx-animals.ts",
    "hub-art/tree-line.ts",
    "plaza/plaza-fountain-art.ts",
    "plaza/plaza-props-art.ts",
    "plaza/plaza-stage-art.ts",
    "plaza/plaza-pond-art.ts",
    // The den brushes the painters borrow.
    "lobby-dens/paint-kit.ts",
    "lobby-dens/kit.ts",
    ...painters,
  ].sort();
}

/** One hash over every input's name and text. */
export function inputsHash() {
  const hash = createHash("sha256");
  for (const file of inputFiles()) {
    hash.update(file + "\0");
    hash.update(readFileSync(SRC + file, "utf8").replace(/\r\n/g, "\n"));
    hash.update("\0");
  }
  return hash.digest("hex");
}
