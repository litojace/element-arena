// What the comic stickers are painted from (docs/story-stickers.md): their
// drawings, marks, rim and catalogue. `paint.spec.ts` writes their hash
// beside the pictures; tests/unit/stickers.test.ts fails when they have
// changed since. The champions they show have hashes of their own
// (champion-art.ts). As with the comic's scenery, the rest they borrow (the
// Keepers' fights, a champion's idle and wave) is not in any hash: paint again
// if a sticker should follow it.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
export const STICKERS_DIR = ROOT + "apps/client/src/story/stickers/";
export const PAINTED_DIR = STICKERS_DIR + "painted/";

/** The files, relative to the repo, in a fixed order. */
export function inputFiles() {
  return readdirSync(STICKERS_DIR + "paint")
    .filter((f) => f.endsWith(".ts"))
    .map((f) => `apps/client/src/story/stickers/paint/${f}`)
    .sort();
}

/** One hash over every input's name and text. */
export function inputsHash() {
  const hash = createHash("sha256");
  for (const file of inputFiles()) {
    hash.update(file + "\0");
    hash.update(readFileSync(ROOT + file, "utf8").replace(/\r\n/g, "\n"));
    hash.update("\0");
  }
  return hash.digest("hex");
}
