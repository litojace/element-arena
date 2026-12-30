// Make a chapter's trail pictures: its layout as numbers, both layers modeled
// and lit in Blender, painted over, and cut into the pieces the game shows
// (docs/story-trail.md, "Modeled in Blender").
//
//   PYTHON=<venv>/bin/python npx tsx scripts/trail-blender/make.mts c1
//
// The Python needs `bpy numpy scipy pillow opencv-python-headless` (Python
// 3.13, the one bpy 5.3 is built for). About 20 minutes on 4 cores. A layer
// the work folder (WORK, or one in the temporary folder) already holds a
// render of, from the same models, is only painted again: seconds.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import {
  HASHES,
  LAND_OF,
  PAINTED_DIR,
  layersOf,
  madeWith,
  modelHash,
  renderHash,
} from "./inputs";
import { layoutOf } from "./layout";
import { BEFORE } from "../../apps/client/src/story/world/trail/trail-turns";

const [chapter] = process.argv.slice(2);
if (!chapter) throw new Error("make.mts <chapter>");
const work = process.env.WORK ?? `${tmpdir()}/trail-blender-${chapter}`;
const hash = modelHash(chapter);

const python = (script: string, ...args: string[]) =>
  execFileSync(
    process.env.PYTHON ?? "python3",
    [fileURLToPath(new URL(script, import.meta.url)), ...args],
    { stdio: "inherit" },
  );

mkdirSync(work, { recursive: true });
writeFileSync(
  `${work}/layout.json`,
  JSON.stringify({ ...layoutOf(chapter), land: LAND_OF[chapter] }),
);
for (const layer of layersOf(chapter)) {
  const own = layer.replace(BEFORE, "");
  const models = renderHash(chapter, own);
  const note = `${work}/${layer}-models.txt`;
  if (!existsSync(note) || readFileSync(note, "utf8") !== models) {
    const look = own === layer ? [] : ["--before"];
    python("model.py", work, "--layer", own, ...look);
    if (renderHash(chapter, own) === models) writeFileSync(note, models);
  }
  python("paint.py", work, layer);
}
python("cut.py", work, PAINTED_DIR);

const hashes = existsSync(HASHES) ? madeWith() : {};
// A model edited while it rendered is not what these pictures show.
if (modelHash(chapter) !== hash)
  throw new Error(`make.mts: ${chapter}'s scripts changed while they ran`);
writeFileSync(
  HASHES,
  JSON.stringify({ ...hashes, [chapter]: hash }, null, 2) + "\n",
);
const pieces = JSON.parse(readFileSync(`${PAINTED_DIR}pieces.json`, "utf8"));
console.log(`${chapter} done:`, Object.keys(pieces).join(", "));
