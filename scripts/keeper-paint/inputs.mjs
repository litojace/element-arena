// What the small Keepers' pictures are made from (docs/den-keepers.md,
// "Painted once"): their poses, perches and painter, and each boss's own rig.
// `paint.spec.ts` writes their hash beside the pictures;
// tests/unit/den-keepers-painted.test.ts fails when they have changed since.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const CLIENT = fileURLToPath(
  new URL("../../apps/client/src/", import.meta.url),
);
export const KEEPERS_DIR = CLIENT + "story/den-keepers/";
export const PAINTED_DIR = KEEPERS_DIR + "painted/";

/** The files, relative to apps/client/src/, in a fixed order. */
export function inputFiles() {
  const bosses =
    /^boss-(cragmuff|tidelotl|inkpurr|snoozaku|prismell|lumiwick|vector-twins)(-(art|paint|shape))?\.ts$/;
  return [
    "story/den-keepers/spots.ts",
    "story/den-keepers/spots/hang.ts",
    "story/den-keepers/spots/row.ts",
    ...readdirSync(KEEPERS_DIR + "paint").map(
      (f) => `story/den-keepers/paint/${f}`,
    ),
    ...readdirSync(CLIENT).filter((f) => bosses.test(f)),
  ].sort();
}

/** One hash over every input's name and text. */
export function inputsHash() {
  const hash = createHash("sha256");
  for (const file of inputFiles()) {
    hash.update(file + "\0");
    hash.update(readFileSync(CLIENT + file, "utf8").replace(/\r\n/g, "\n"));
    hash.update("\0");
  }
  return hash.digest("hex");
}
