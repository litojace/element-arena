// What the story comic's painted scenery is made from (docs/story-scenery.md,
// "Painted when the game is built"): its painters, its frame, and the den
// brushes they borrow. `paint.spec.ts` writes their hash beside the pictures;
// tests/unit/story-scenery.test.ts fails when they have changed since, so the
// comic never ships pictures of an older painting. As with the dens, the
// shared art it borrows from elsewhere (hub-art/gfx.ts's rock, the courts'
// and world-art kits, coliseum-parts.ts's crystals) is not in the hash, so a
// Plaza or court change never turns this red: paint again if the scenery
// should follow one.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SRC = fileURLToPath(new URL("../../apps/client/src/", import.meta.url));
export const SCENERY_DIR = SRC + "story/comic/scenery/";
export const PAINTED_DIR = SCENERY_DIR + "painted/";

/** The files, relative to apps/client/src/, in a fixed order. */
export function inputFiles() {
  const painters = readdirSync(SCENERY_DIR + "paint")
    .filter((f) => f.endsWith(".ts"))
    .map((f) => `story/comic/scenery/paint/${f}`);
  return [
    "story/comic/scenery/vale-frame.ts",
    "story/comic/scenery/props.ts",
    // The den brushes the painters use (paint/brush.ts).
    "lobby-dens/paint-kit.ts",
    "lobby-dens/scenery.ts",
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
