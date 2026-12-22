// What the story trails' painted pictures are made from (docs/story-trail.md,
// "Painted when the game is built"): their painters, the layout and scene
// data they paint from, the chapters' stage lists, and the comic painters and
// den brushes they borrow. `paint.spec.ts` writes their hash beside the
// pictures; tests/unit/story-trail-paint.test.ts fails when they have changed
// since, so the trail never ships pictures of an older painting.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const SRC = ROOT + "apps/client/src/";
export const TRAIL_DIR = SRC + "story/world/trail/";
export const PAINTED_DIR = TRAIL_DIR + "painted/";

const tsIn = (dir) =>
  readdirSync(ROOT + dir, { recursive: true })
    .filter((f) => String(f).endsWith(".ts"))
    .map((f) => `${dir}${f}`);

/** The files, relative to the repository, in a fixed order. */
export function inputFiles() {
  return [
    ...tsIn("apps/client/src/story/world/trail/paint/"),
    ...tsIn("apps/client/src/story/comic/scenery/paint/"),
    ...tsIn("packages/shared/src/story/chapters/"),
    "packages/shared/src/story/catalog.ts",
    "apps/client/src/story/comic/scenery/vale-frame.ts",
    "apps/client/src/story/comic/scenery/props.ts",
    "apps/client/src/story/world/trail/trail-layout.ts",
    "apps/client/src/story/world/trail/trail-scenes.ts",
    "apps/client/src/story/world/world-model.ts",
    "apps/client/src/story/world/world-regions.ts",
    "apps/client/src/lobby-dens/paint-kit.ts",
    "apps/client/src/lobby-dens/scenery.ts",
    "apps/client/src/lobby-dens/kit.ts",
  ].sort();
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
