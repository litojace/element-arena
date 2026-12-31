// Make a duel court's pictures: its layout as numbers, each part modeled and
// lit in Blender, painted over, and cut into the pictures the game draws
// (docs/modeled-courts.md).
//
//   PYTHON=<venv>/bin/python npx tsx scripts/court-blender/make.mts sandstorm-canyon
//
// The Python needs `bpy numpy scipy pillow opencv-python-headless` (Python
// 3.13, the one bpy 5.3 is built for). A part the work folder (WORK, or one in
// the temporary folder) already holds a render of, from the same models, is
// only painted again: seconds.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import {
  HASHES,
  PAINTED_DIR,
  isModeled,
  madeWith,
  modelHash,
  renderHash,
} from "./inputs";
import { layoutOf, partsOf } from "./layout";

const [court] = process.argv.slice(2);
if (!court || !isModeled(court))
  throw new Error(`make.mts <court>: no model for "${court}"`);
const work = process.env.WORK ?? `${tmpdir()}/court-blender-${court}`;
const hash = modelHash(court);

const python = (script: string, ...args: string[]) =>
  execFileSync(
    process.env.PYTHON ?? "python3",
    [fileURLToPath(new URL(script, import.meta.url)), ...args],
    { stdio: "inherit" },
  );

mkdirSync(work, { recursive: true });
writeFileSync(`${work}/layout.json`, JSON.stringify(layoutOf(court)));
const models = renderHash(court);
for (const [part, scale] of partsOf(court)) {
  const note = `${work}/${part}-models.txt`;
  const made = `${models} ${scale}`;
  if (!existsSync(note) || readFileSync(note, "utf8") !== made) {
    python("render.py", work, "--part", part, "--scale", String(scale));
    // A model edited while it rendered is not what this render shows.
    if (renderHash(court) === models) writeFileSync(note, made);
  }
  python("paint_court.py", work, part);
}
python("cut.py", work, PAINTED_DIR, court);

if (modelHash(court) !== hash)
  throw new Error(`make.mts: ${court}'s scripts changed while they ran`);
writeFileSync(
  HASHES,
  JSON.stringify({ ...madeWith(), [court]: hash }, null, 2) + "\n",
);
console.log(`${court} done`);
